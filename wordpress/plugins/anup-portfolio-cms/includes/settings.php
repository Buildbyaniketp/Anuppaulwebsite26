<?php
/**
 * Admin settings page: Settings → Portfolio Revalidation.
 *
 * Lets an editor set the Next.js revalidate webhook URL + shared secret from
 * wp-admin instead of editing wp-config.php. These write the same options
 * (`anup_revalidate_url` / `anup_revalidate_secret`) that revalidate.php reads.
 *
 * If the matching wp-config.php constant (APC_REVALIDATE_URL / APC_REVALIDATE_SECRET)
 * is defined it takes precedence, so the corresponding field is shown read-only
 * for reference and its value is ignored.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const APC_SETTINGS_GROUP = 'apc_revalidation';
const APC_SETTINGS_PAGE  = 'anup-revalidation';

/** Register the options page under the Settings menu. */
add_action( 'admin_menu', function () {
	add_options_page(
		__( 'Portfolio Revalidation', 'anup-portfolio-cms' ),
		__( 'Portfolio Revalidation', 'anup-portfolio-cms' ),
		'manage_options',
		APC_SETTINGS_PAGE,
		'apc_render_revalidation_page'
	);
} );

/** Register the two settings, one section, and their fields. */
add_action( 'admin_init', function () {
	register_setting( APC_SETTINGS_GROUP, 'anup_revalidate_url', array(
		'type'              => 'string',
		'sanitize_callback' => 'esc_url_raw',
		'default'           => '',
	) );
	register_setting( APC_SETTINGS_GROUP, 'anup_revalidate_secret', array(
		'type'              => 'string',
		'sanitize_callback' => 'sanitize_text_field',
		'default'           => '',
	) );

	add_settings_section(
		'apc_revalidation_section',
		'',
		'apc_revalidation_section_intro',
		APC_SETTINGS_PAGE
	);

	add_settings_field(
		'anup_revalidate_url',
		__( 'Revalidate URL', 'anup-portfolio-cms' ),
		'apc_field_revalidate_url',
		APC_SETTINGS_PAGE,
		'apc_revalidation_section',
		array( 'label_for' => 'anup_revalidate_url' )
	);
	add_settings_field(
		'anup_revalidate_secret',
		__( 'Shared secret', 'anup-portfolio-cms' ),
		'apc_field_revalidate_secret',
		APC_SETTINGS_PAGE,
		'apc_revalidation_section',
		array( 'label_for' => 'anup_revalidate_secret' )
	);
} );

/** Intro copy above the fields. */
function apc_revalidation_section_intro() {
	echo '<p>' . esc_html__(
		'When content is saved, WordPress pings the Next.js site so it rebuilds just the affected pages (on-demand ISR) and edits appear within seconds. Set the frontend endpoint and a shared secret below — the secret must exactly match REVALIDATE_SECRET in the Next.js (Vercel) environment.',
		'anup-portfolio-cms'
	) . '</p>';
}

/** Revalidate URL field (read-only when the constant overrides it). */
function apc_field_revalidate_url() {
	$const = defined( 'APC_REVALIDATE_URL' ) ? (string) APC_REVALIDATE_URL : '';
	$value = '' !== $const ? $const : (string) get_option( 'anup_revalidate_url', '' );
	printf(
		'<input type="url" name="anup_revalidate_url" id="anup_revalidate_url" class="regular-text code" value="%s" placeholder="https://anuppaulwebsite26.vercel.app/api/revalidate"%s />',
		esc_attr( $value ),
		'' !== $const ? ' readonly' : ''
	);
	if ( '' !== $const ) {
		echo '<p class="description">' . esc_html__( 'Set by the APC_REVALIDATE_URL constant in wp-config.php — that value is used and this field is ignored.', 'anup-portfolio-cms' ) . '</p>';
	} else {
		echo '<p class="description">' . esc_html__( 'The Next.js endpoint, e.g. https://anuppaulwebsite26.vercel.app/api/revalidate', 'anup-portfolio-cms' ) . '</p>';
	}
}

/** Shared secret field (read-only when the constant overrides it). */
function apc_field_revalidate_secret() {
	$const = defined( 'APC_REVALIDATE_SECRET' ) ? (string) APC_REVALIDATE_SECRET : '';
	$value = '' !== $const ? $const : (string) get_option( 'anup_revalidate_secret', '' );
	printf(
		'<input type="password" name="anup_revalidate_secret" id="anup_revalidate_secret" class="regular-text" value="%s" autocomplete="off"%s />',
		esc_attr( $value ),
		'' !== $const ? ' readonly' : ''
	);
	if ( '' !== $const ) {
		echo '<p class="description">' . esc_html__( 'Set by the APC_REVALIDATE_SECRET constant in wp-config.php — that value is used and this field is ignored.', 'anup-portfolio-cms' ) . '</p>';
	} else {
		echo '<p class="description">' . esc_html__( 'Must exactly match REVALIDATE_SECRET in the Next.js (Vercel) environment.', 'anup-portfolio-cms' ) . '</p>';
	}
}

/** Render the settings page shell. */
function apc_render_revalidation_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	?>
	<div class="wrap">
		<h1><?php echo esc_html( get_admin_page_title() ); ?></h1>
		<form action="options.php" method="post">
			<?php
			settings_fields( APC_SETTINGS_GROUP );
			do_settings_sections( APC_SETTINGS_PAGE );
			submit_button();
			?>
		</form>
	</div>
	<?php
}
