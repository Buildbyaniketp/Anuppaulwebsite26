<?php
/**
 * Revalidation webhook.
 *
 * When content is saved, ping the Next.js site so it rebuilds just the affected
 * pages (on-demand ISR) and edits appear within seconds.
 *
 * Configure where to ping + the shared secret either in wp-config.php:
 *     define( 'APC_REVALIDATE_URL', 'http://localhost:3000/api/revalidate' );
 *     define( 'APC_REVALIDATE_SECRET', 'some-long-random-string' );
 * or via the options `anup_revalidate_url` / `anup_revalidate_secret`.
 * The secret must match REVALIDATE_SECRET in the Next.js .env.local.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function apc_revalidate_url() {
	if ( defined( 'APC_REVALIDATE_URL' ) ) {
		return APC_REVALIDATE_URL;
	}
	return (string) get_option( 'anup_revalidate_url', '' );
}

function apc_revalidate_secret() {
	if ( defined( 'APC_REVALIDATE_SECRET' ) ) {
		return APC_REVALIDATE_SECRET;
	}
	return (string) get_option( 'anup_revalidate_secret', '' );
}

/** POST a list of paths to the Next.js revalidate endpoint (non-blocking). */
function apc_revalidate( array $paths ) {
	$url = apc_revalidate_url();
	if ( ! $url ) {
		return;
	}
	wp_remote_post( $url, array(
		'timeout'  => 0.01,   // fire-and-forget
		'blocking' => false,
		'headers'  => array( 'Content-Type' => 'application/json' ),
		'body'     => wp_json_encode( array(
			'secret' => apc_revalidate_secret(),
			'paths'  => array_values( array_unique( $paths ) ),
		) ),
	) );
}

/** A category was saved → refresh that page, the homepage, and any list that depends on order. */
add_action( 'save_post_apc_category', function ( $post_id, $post ) {
	if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
		return;
	}
	apc_revalidate( array(
		'/',                              // homepage carousel may reference it
		'/work/' . $post->post_name,      // the category page itself
		'/about',                         // layout/nav reflects categories
	) );
}, 10, 2 );

/** Global settings (About text, footer, header scripts, homepage carousel) changed → refresh broadly. */
function apc_revalidate_settings() {
	apc_revalidate( array( '/', '/about', '/tearsheets' ) );
}
add_action( 'pods_api_post_save_pod_item_anup_settings', 'apc_revalidate_settings' );

// Fallback: catch direct option writes for our settings keys.
foreach ( array( 'added_option', 'updated_option' ) as $hook ) {
	add_action( $hook, function ( $option ) {
		if ( is_string( $option ) && strpos( $option, 'anup_' ) === 0 ) {
			apc_revalidate_settings();
		}
	} );
}
