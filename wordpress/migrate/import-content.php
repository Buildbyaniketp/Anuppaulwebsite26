<?php
/**
 * One-time content importer. Seeds WordPress from content.json (produced by
 * export-content.ts). Idempotent + resumable: images are deduped by source URL,
 * categories upsert by slug, list types are rebuilt per phase.
 *
 * Run a phase at a time (keeps each invocation bounded):
 *   wp eval-file wordpress/migrate/import-content.php settings
 *   wp eval-file wordpress/migrate/import-content.php awards
 *   wp eval-file wordpress/migrate/import-content.php credentials
 *   wp eval-file wordpress/migrate/import-content.php slides
 *   wp eval-file wordpress/migrate/import-content.php category portraits
 *   wp eval-file wordpress/migrate/import-content.php categories      # all six
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
require_once ABSPATH . 'wp-admin/includes/media.php';
require_once ABSPATH . 'wp-admin/includes/file.php';
require_once ABSPATH . 'wp-admin/includes/image.php';

$DATA  = json_decode( file_get_contents( __DIR__ . '/content.json' ), true );
$phase = isset( $args[0] ) ? $args[0] : 'all';
$only  = isset( $args[1] ) ? $args[1] : null;

function apc_log( $m ) { WP_CLI::log( $m ); }

/** Download a remote image into the Media Library once (deduped by source URL). */
function apc_sideload( $url, $alt = '', $caption = '' ) {
	$found = get_posts( array(
		'post_type'   => 'attachment',
		'post_status' => 'inherit',
		'meta_key'    => '_apc_source_url',
		'meta_value'  => $url,
		'numberposts' => 1,
		'fields'      => 'ids',
	) );
	if ( $found ) {
		$id = (int) $found[0];
	} else {
		$tmp = download_url( $url, 60 );
		if ( is_wp_error( $tmp ) ) {
			apc_log( '  ! download failed: ' . $url . ' (' . $tmp->get_error_message() . ')' );
			return 0;
		}
		$name = basename( parse_url( $url, PHP_URL_PATH ) );
		$id   = media_handle_sideload( array( 'name' => $name, 'tmp_name' => $tmp ), 0 );
		if ( is_wp_error( $id ) ) {
			@unlink( $tmp );
			apc_log( '  ! sideload failed: ' . $url . ' (' . $id->get_error_message() . ')' );
			return 0;
		}
		update_post_meta( $id, '_apc_source_url', $url );
	}
	if ( $alt !== '' ) {
		update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	}
	if ( $caption !== '' ) {
		wp_update_post( array( 'ID' => $id, 'post_excerpt' => $caption ) );
	}
	return (int) $id;
}

function apc_delete_type( $type ) {
	foreach ( get_posts( array( 'post_type' => $type, 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids' ) ) as $id ) {
		wp_delete_post( $id, true );
	}
}

function apc_import_settings( $D ) {
	$a = $D['about'];
	$s = $D['settings'];
	$portrait = apc_sideload( $a['portrait']['src'], $a['portrait']['alt'] );
	pods( 'anup_settings' )->save( array(
		'about_name'            => $a['name'],
		'about_credential_line' => $a['credentialLine'],
		'about_bio'             => implode( "\n\n", $a['bio'] ),
		'about_portrait'        => $portrait ?: null,
		'contact_email'         => $a['email'],
		'contact_phone'         => $a['phone'],
		'contact_location'      => $a['location'],
		'footer_copyright'      => $s['footerCopyright'],
		'social_instagram'      => $s['instagram'],
		'social_linkedin'       => $s['linkedin'],
		'nav_wordmark'          => $s['navWordmark'],
		'header_scripts'        => $s['headerScripts'],
		'seo_title'             => $s['seoTitle'],
		'seo_description'       => $s['seoDescription'],
	) );
	apc_log( 'settings: saved (portrait #' . $portrait . ')' );
}

function apc_import_awards( $D ) {
	apc_delete_type( 'apc_award' );
	$i = 0;
	foreach ( $D['awards'] as $aw ) {
		$id = wp_insert_post( array(
			'post_type'   => 'apc_award',
			'post_status' => 'publish',
			'post_title'  => $aw['title'],
			'menu_order'  => $i++,
		) );
		pods( 'apc_award', $id )->save( array( 'year' => $aw['year'], 'location' => $aw['location'] ) );
	}
	apc_log( 'awards: created ' . $i );
}

function apc_import_credentials( $D ) {
	apc_delete_type( 'apc_credential' );
	$i = 0;
	foreach ( $D['credentials'] as $cr ) {
		$id = wp_insert_post( array(
			'post_type'   => 'apc_credential',
			'post_status' => 'publish',
			'post_title'  => $cr['abbr'],
			'menu_order'  => $i++,
		) );
		pods( 'apc_credential', $id )->save( array( 'abbr' => $cr['abbr'], 'full' => $cr['full'], 'year' => $cr['year'] ) );
	}
	apc_log( 'credentials: created ' . $i );
}

function apc_import_slides( $D ) {
	apc_delete_type( 'apc_slide' );
	$i = 0;
	foreach ( $D['carousel'] as $sl ) {
		$img = apc_sideload( $sl['src'], $sl['alt'], $sl['caption'] );
		if ( ! $img ) { continue; }
		$id = wp_insert_post( array(
			'post_type'   => 'apc_slide',
			'post_status' => 'publish',
			'post_title'  => $sl['caption'] . ' #' . ( $i + 1 ),
			'menu_order'  => $i++,
		) );
		pods( 'apc_slide', $id )->save( array(
			'image'         => $img,
			'caption'       => $sl['caption'],
			'category_slug' => $sl['categorySlug'],
		) );
		apc_log( '  slide ' . $i . ' → #' . $img );
	}
	apc_log( 'slides: created ' . $i );
}

function apc_import_category( $cat ) {
	$existing = get_posts( array( 'post_type' => 'apc_category', 'name' => $cat['slug'], 'post_status' => 'any', 'numberposts' => 1 ) );
	$postarr  = array(
		'post_type'   => 'apc_category',
		'post_status' => 'publish',
		'post_title'  => $cat['title'],
		'post_name'   => $cat['slug'],
		'menu_order'  => $cat['order'],
	);
	if ( $existing ) {
		$postarr['ID'] = $existing[0]->ID;
	}
	$id = wp_insert_post( $postarr );

	$ids = array();
	foreach ( $cat['images'] as $im ) {
		$aid = apc_sideload( $im['src'], $im['alt'] );
		if ( $aid ) { $ids[] = $aid; }
	}
	pods( 'apc_category', $id )->save( array( 'description' => $cat['description'], 'images' => $ids ) );
	apc_log( 'category ' . $cat['slug'] . ': post #' . $id . ', ' . count( $ids ) . ' images' );
}

switch ( $phase ) {
	case 'settings':    apc_import_settings( $DATA ); break;
	case 'awards':      apc_import_awards( $DATA ); break;
	case 'credentials': apc_import_credentials( $DATA ); break;
	case 'slides':      apc_import_slides( $DATA ); break;
	case 'category':
		foreach ( $DATA['categories'] as $c ) {
			if ( $c['slug'] === $only ) { apc_import_category( $c ); }
		}
		break;
	case 'categories':
		foreach ( $DATA['categories'] as $c ) { apc_import_category( $c ); }
		break;
	case 'all':
		apc_import_settings( $DATA );
		apc_import_awards( $DATA );
		apc_import_credentials( $DATA );
		apc_import_slides( $DATA );
		foreach ( $DATA['categories'] as $c ) { apc_import_category( $c ); }
		break;
	default:
		WP_CLI::error( 'Unknown phase: ' . $phase );
}
WP_CLI::success( 'phase "' . $phase . '" done' );
