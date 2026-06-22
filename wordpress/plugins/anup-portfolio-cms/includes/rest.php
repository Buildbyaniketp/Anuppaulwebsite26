<?php
/**
 * REST API the Next.js frontend reads.  Namespace: /wp-json/anup/v1/
 *
 *   GET /categories       → [{ slug, title, description, order }]
 *   GET /category/<slug>  → { slug, title, description, order, images:[Image] }
 *   GET /home             → { carousel:[Image & { categorySlug }] }
 *   GET /about            → { name, credentialLine, bio:[..], portrait:Image|null,
 *                             email, phone, location, awards:[..], credentials:[..] }
 *   GET /settings         → { footer:{...}, nav:{...}, headerScripts, seo:{...} }
 *
 * Image shape: { src, alt, caption, width, height }
 * All readers are defensive: missing data returns sensible empties.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/** Read a Pods field from any pod/post, falling back to post meta. */
function apc_field( $pod_name, $post_id, $name, $default = '' ) {
	if ( function_exists( 'pods' ) ) {
		$pod = pods( $pod_name, $post_id );
		if ( $pod && $pod->exists() ) {
			$val = $pod->field( $name );
			if ( $val !== null && $val !== false && $val !== '' ) {
				return $val;
			}
		}
	}
	$meta = get_post_meta( $post_id, $name, true );
	return ( $meta === '' || $meta === false ) ? $default : $meta;
}

/** Read a global setting from the `anup_settings` Pods settings page. */
function apc_setting( $name, $default = '' ) {
	if ( function_exists( 'pods' ) ) {
		$pod = pods( 'anup_settings' );
		if ( $pod ) {
			$val = $pod->field( $name );
			if ( $val !== null && $val !== false && $val !== '' ) {
				return $val;
			}
		}
	}
	$opt = get_option( 'anup_' . $name, null );
	return ( $opt === null ) ? $default : $opt;
}

/** Normalise a Pods file value into an ordered array of attachment IDs. */
function apc_to_ids( $value ) {
	if ( empty( $value ) ) {
		return array();
	}
	if ( is_array( $value ) && isset( $value['ID'] ) ) {
		return array( (int) $value['ID'] );
	}
	if ( is_object( $value ) && isset( $value->ID ) ) {
		return array( (int) $value->ID );
	}
	$ids = array();
	foreach ( (array) $value as $item ) {
		if ( is_array( $item ) && isset( $item['ID'] ) ) {
			$ids[] = (int) $item['ID'];
		} elseif ( is_object( $item ) && isset( $item->ID ) ) {
			$ids[] = (int) $item->ID;
		} elseif ( is_numeric( $item ) ) {
			$ids[] = (int) $item;
		}
	}
	return $ids;
}

/** Map a WP attachment ID → our Image shape. */
function apc_image( $attachment_id ) {
	$attachment_id = (int) $attachment_id;
	if ( ! $attachment_id ) {
		return null;
	}
	$src = wp_get_attachment_image_url( $attachment_id, 'full' );
	if ( ! $src ) {
		return null;
	}
	$meta = wp_get_attachment_metadata( $attachment_id );
	$post = get_post( $attachment_id );

	return array(
		'src'     => $src,
		'alt'     => (string) get_post_meta( $attachment_id, '_wp_attachment_image_alt', true ),
		'caption' => $post ? (string) $post->post_excerpt : '',
		'width'   => isset( $meta['width'] ) ? (int) $meta['width'] : 0,
		'height'  => isset( $meta['height'] ) ? (int) $meta['height'] : 0,
	);
}

function apc_category_summary( $post ) {
	return array(
		'slug'        => $post->post_name,
		'title'       => $post->post_title,
		'description' => (string) apc_field( 'apc_category', $post->ID, 'description' ),
		'order'       => (int) $post->menu_order,
	);
}

function apc_get_categories() {
	$posts = get_posts( array(
		'post_type'   => 'apc_category',
		'post_status' => 'publish',
		'numberposts' => -1,
		'orderby'     => 'menu_order',
		'order'       => 'ASC',
	) );
	return array_map( 'apc_category_summary', $posts );
}

function apc_get_category( $request ) {
	$slug  = sanitize_title( $request['slug'] );
	$posts = get_posts( array(
		'post_type'   => 'apc_category',
		'name'        => $slug,
		'post_status' => 'publish',
		'numberposts' => 1,
	) );
	if ( empty( $posts ) ) {
		return new WP_Error( 'not_found', 'Category not found', array( 'status' => 404 ) );
	}
	$post = $posts[0];
	$data = apc_category_summary( $post );

	$images = array();
	foreach ( apc_to_ids( apc_field( 'apc_category', $post->ID, 'images', array() ) ) as $id ) {
		$img = apc_image( $id );
		if ( $img ) {
			$images[] = $img;
		}
	}
	$data['images'] = $images;
	return $data;
}

function apc_get_home() {
	$slides   = get_posts( array(
		'post_type'   => 'apc_slide',
		'post_status' => 'publish',
		'numberposts' => -1,
		'orderby'     => 'menu_order',
		'order'       => 'ASC',
	) );
	$carousel = array();
	foreach ( $slides as $slide ) {
		$ids = apc_to_ids( apc_field( 'apc_slide', $slide->ID, 'image', array() ) );
		$img = ! empty( $ids ) ? apc_image( $ids[0] ) : null;
		if ( ! $img ) {
			continue;
		}
		$caption = (string) apc_field( 'apc_slide', $slide->ID, 'caption' );
		if ( $caption !== '' ) {
			$img['caption'] = $caption;
		}
		$img['categorySlug'] = (string) apc_field( 'apc_slide', $slide->ID, 'category_slug' );
		$carousel[]          = $img;
	}
	return array( 'carousel' => $carousel );
}

function apc_get_about() {
	$bio = apc_setting( 'about_bio', '' );
	$bio = is_array( $bio ) ? $bio : array_values( array_filter( array_map( 'trim', preg_split( '/\n\s*\n/', (string) $bio ) ) ) );

	$awards = array_map( function ( $p ) {
		return array(
			'year'     => (string) apc_field( 'apc_award', $p->ID, 'year' ),
			'title'    => $p->post_title,
			'location' => (string) apc_field( 'apc_award', $p->ID, 'location' ),
		);
	}, get_posts( array( 'post_type' => 'apc_award', 'numberposts' => -1, 'orderby' => 'menu_order', 'order' => 'ASC' ) ) );

	$credentials = array_map( function ( $p ) {
		return array(
			'abbr' => (string) apc_field( 'apc_credential', $p->ID, 'abbr' ),
			'full' => (string) apc_field( 'apc_credential', $p->ID, 'full' ),
			'year' => (string) apc_field( 'apc_credential', $p->ID, 'year' ),
		);
	}, get_posts( array( 'post_type' => 'apc_credential', 'numberposts' => -1, 'orderby' => 'menu_order', 'order' => 'ASC' ) ) );

	$portrait_ids = apc_to_ids( apc_setting( 'about_portrait', array() ) );

	return array(
		'name'           => (string) apc_setting( 'about_name', 'Anup Paul' ),
		'credentialLine' => (string) apc_setting( 'about_credential_line', '' ),
		'bio'            => $bio,
		'portrait'       => ! empty( $portrait_ids ) ? apc_image( $portrait_ids[0] ) : null,
		'email'          => (string) apc_setting( 'contact_email', '' ),
		'phone'          => (string) apc_setting( 'contact_phone', '' ),
		'location'       => (string) apc_setting( 'contact_location', '' ),
		'awards'         => $awards,
		'credentials'    => $credentials,
	);
}

function apc_get_settings() {
	return array(
		'footer' => array(
			'copyright' => (string) apc_setting( 'footer_copyright', '' ),
			'instagram' => (string) apc_setting( 'social_instagram', '' ),
			'linkedin'  => (string) apc_setting( 'social_linkedin', '' ),
			'email'     => (string) apc_setting( 'contact_email', '' ),
		),
		'nav' => array(
			'wordmark' => (string) apc_setting( 'nav_wordmark', 'ANUP PAUL' ),
			'email'    => (string) apc_setting( 'contact_email', '' ),
		),
		'headerScripts' => (string) apc_setting( 'header_scripts', '' ),
		'seo' => array(
			'title'       => (string) apc_setting( 'seo_title', '' ),
			'description' => (string) apc_setting( 'seo_description', '' ),
		),
	);
}

add_action( 'rest_api_init', function () {
	$ro = array( 'methods' => 'GET', 'permission_callback' => '__return_true' );

	register_rest_route( APC_REST_NS, '/categories', $ro + array( 'callback' => 'apc_get_categories' ) );
	register_rest_route( APC_REST_NS, '/category/(?P<slug>[a-z0-9-]+)', $ro + array( 'callback' => 'apc_get_category' ) );
	register_rest_route( APC_REST_NS, '/home', $ro + array( 'callback' => 'apc_get_home' ) );
	register_rest_route( APC_REST_NS, '/about', $ro + array( 'callback' => 'apc_get_about' ) );
	register_rest_route( APC_REST_NS, '/settings', $ro + array( 'callback' => 'apc_get_settings' ) );
} );
