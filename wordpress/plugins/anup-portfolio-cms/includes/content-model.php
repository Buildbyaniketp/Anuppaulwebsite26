<?php
/**
 * Content model — registered in code via Pods (so it lives in git, not just the DB).
 *
 * Post types (each row the owner edits in wp-admin):
 *   apc_category   — one per work category; /work/<slug>. Fields: description, images[].
 *   apc_slide      — homepage carousel slides. Fields: image, caption, category_slug. Order = menu_order.
 *   apc_award      — one per award. Post title = award title. Fields: year, location. Order = menu_order.
 *   apc_credential — one per credential. Fields: abbr, full, year.
 *
 * Settings page `anup_settings` — single global text (About, footer, nav, header scripts, SEO).
 *
 * Per-image alt + caption come from each Media Library item (WP-native), so they're
 * edited once and reused everywhere.
 *
 * NOTE: pods_register_group() iterates field *values*, so every field must carry
 * its own 'name'. The array key is ignored.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// Pods registers post types on init:11 — queue ours before that.
add_action( 'init', function () {
	if ( ! function_exists( 'pods_register_type' ) ) {
		return;
	}

	pods_register_type( 'post_type', 'apc_category', array(
		'label'          => 'Work Categories',
		'label_singular' => 'Work Category',
		'public'         => true,
		'supports'       => array( 'title', 'page-attributes' ), // page-attributes → "Order"
		'menu_icon'      => 'dashicons-format-gallery',
		'menu_position'  => 5,
		'show_in_rest'   => 1,
		'has_archive'    => false,
	) );

	pods_register_type( 'post_type', 'apc_slide', array(
		'label'          => 'Homepage Slides',
		'label_singular' => 'Slide',
		'public'         => false,
		'show_ui'        => true,
		'supports'       => array( 'title', 'page-attributes' ),
		'menu_icon'      => 'dashicons-images-alt2',
		'menu_position'  => 4,
	) );

	pods_register_type( 'post_type', 'apc_award', array(
		'label'          => 'Awards',
		'label_singular' => 'Award',
		'public'         => false,
		'show_ui'        => true,
		'supports'       => array( 'title', 'page-attributes' ),
		'menu_icon'      => 'dashicons-awards',
		'menu_position'  => 6,
	) );

	pods_register_type( 'post_type', 'apc_credential', array(
		'label'          => 'Credentials',
		'label_singular' => 'Credential',
		'public'         => false,
		'show_ui'        => true,
		'supports'       => array( 'title', 'page-attributes' ),
		'menu_position'  => 7,
	) );

	pods_register_type( 'settings', 'anup_settings', array(
		'label'         => 'Site Content',
		'menu_name'     => 'Site Content',
		'menu_location' => 'top',
		'menu_icon'     => 'dashicons-admin-customizer',
	) );
}, 9 );

// Groups/fields after the types are queued (still before Pods' init:11).
add_action( 'init', function () {
	if ( ! function_exists( 'pods_register_group' ) ) {
		return;
	}

	pods_register_group( array( 'name' => 'category_details', 'label' => 'Category' ), 'apc_category', array(
		array( 'name' => 'description', 'label' => 'Description', 'type' => 'paragraph' ),
		array(
			'name'             => 'images',
			'label'            => 'Images',
			'type'             => 'file',
			'file_format_type' => 'multi',
			'file_uploader'    => 'attachment',
			'file_type'        => 'images',
			'description'      => 'Drag to reorder. Set each image’s alt text + caption on the media item itself.',
		),
	) );

	pods_register_group( array( 'name' => 'slide_details', 'label' => 'Slide' ), 'apc_slide', array(
		array( 'name' => 'image', 'label' => 'Image', 'type' => 'file', 'file_format_type' => 'single', 'file_uploader' => 'attachment', 'file_type' => 'images' ),
		array( 'name' => 'caption', 'label' => 'Caption', 'type' => 'text' ),
		array( 'name' => 'category_slug', 'label' => 'Links to category (slug)', 'type' => 'text', 'description' => 'e.g. portraits' ),
	) );

	pods_register_group( array( 'name' => 'award_details', 'label' => 'Award' ), 'apc_award', array(
		array( 'name' => 'year', 'label' => 'Year', 'type' => 'text' ),
		array( 'name' => 'location', 'label' => 'Location', 'type' => 'text' ),
	) );

	pods_register_group( array( 'name' => 'credential_details', 'label' => 'Credential' ), 'apc_credential', array(
		array( 'name' => 'abbr', 'label' => 'Abbreviation', 'type' => 'text' ),
		array( 'name' => 'full', 'label' => 'Full name', 'type' => 'text' ),
		array( 'name' => 'year', 'label' => 'Year', 'type' => 'text' ),
	) );

	pods_register_group( array( 'name' => 'about', 'label' => 'About page' ), 'anup_settings', array(
		array( 'name' => 'about_name', 'label' => 'Name', 'type' => 'text', 'default_value' => 'Anup Paul' ),
		array( 'name' => 'about_credential_line', 'label' => 'Credential line', 'type' => 'text' ),
		array( 'name' => 'about_bio', 'label' => 'Biography', 'type' => 'paragraph', 'description' => 'Leave a blank line between paragraphs.' ),
		array( 'name' => 'about_portrait', 'label' => 'Portrait', 'type' => 'file', 'file_format_type' => 'single', 'file_uploader' => 'attachment', 'file_type' => 'images' ),
		array( 'name' => 'contact_email', 'label' => 'Contact email', 'type' => 'email' ),
		array( 'name' => 'contact_phone', 'label' => 'Contact phone', 'type' => 'text' ),
		array( 'name' => 'contact_location', 'label' => 'Location', 'type' => 'text' ),
	) );

	pods_register_group( array( 'name' => 'footer_nav', 'label' => 'Footer & nav' ), 'anup_settings', array(
		array( 'name' => 'footer_copyright', 'label' => 'Footer copyright', 'type' => 'text' ),
		array( 'name' => 'social_instagram', 'label' => 'Instagram URL', 'type' => 'website' ),
		array( 'name' => 'social_linkedin', 'label' => 'LinkedIn URL', 'type' => 'website' ),
		array( 'name' => 'nav_wordmark', 'label' => 'Nav wordmark', 'type' => 'text', 'default_value' => 'ANUP PAUL' ),
	) );

	pods_register_group( array( 'name' => 'scripts_seo', 'label' => 'Scripts & SEO' ), 'anup_settings', array(
		array( 'name' => 'header_scripts', 'label' => 'Header scripts (analytics)', 'type' => 'paragraph', 'description' => 'Pasted verbatim into <head>.' ),
		array( 'name' => 'seo_title', 'label' => 'SEO title', 'type' => 'text' ),
		array( 'name' => 'seo_description', 'label' => 'SEO description', 'type' => 'paragraph' ),
	) );
}, 10 );
