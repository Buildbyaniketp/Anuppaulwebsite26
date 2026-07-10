<?php
/**
 * Plugin Name:       Anup Portfolio CMS
 * Description:        Headless content model + REST API + revalidation webhook for the Anup Paul Next.js portfolio. All custom backend logic lives here.
 * Version:           0.2.0
 * Requires PHP:      7.4
 * Author:            Anup Paul portfolio
 * Text Domain:       anup-portfolio-cms
 *
 * This is the single "functions directory" for the site: it registers the
 * content types the owner edits in wp-admin (via Pods), exposes a small REST
 * API the Next.js frontend reads, and pings the frontend to refresh on save.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit; // No direct access.
}

define( 'APC_VERSION', '0.2.0' );
define( 'APC_REST_NS', 'anup/v1' );
define( 'APC_DIR', plugin_dir_path( __FILE__ ) );

require_once APC_DIR . 'includes/content-model.php'; // Pods types + fields + settings
require_once APC_DIR . 'includes/rest.php';          // REST endpoints the site reads
require_once APC_DIR . 'includes/revalidate.php';    // Notify Next.js on save
require_once APC_DIR . 'includes/settings.php';      // Settings → Portfolio Revalidation admin page

// Pods registers the post types on init; just flush rewrites on (de)activation.
register_activation_hook( __FILE__, 'flush_rewrite_rules' );
register_deactivation_hook( __FILE__, 'flush_rewrite_rules' );
