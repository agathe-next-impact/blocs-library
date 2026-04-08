<?php
/**
 * Plugin Name:       Événements — CPT + Bloc + Inscription
 * Description:       Plugin d'événements avec CPT, bloc Gutenberg (grille/liste), template single et formulaire d'inscription payante (Forminator/CF7/WPForms).
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * Author:            Studio
 * License:           GPL-2.0-or-later
 * Text Domain:       events-plugin
 */

defined( 'ABSPATH' ) || exit;

define( 'EVP_PLUGIN_FILE', __FILE__ );
define( 'EVP_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'EVP_PLUGIN_URL', plugin_dir_url( __FILE__ ) );
define( 'EVP_VERSION', '1.0.0' );

/**
 * Version dynamique (cache-bust assets).
 */
function evp_get_version() {
	$files = array_merge(
		glob( EVP_PLUGIN_DIR . 'blocks/events-list/*.{js,css,php}', GLOB_BRACE ) ?: [],
		glob( EVP_PLUGIN_DIR . 'assets/css/*.css' ) ?: [],
		glob( EVP_PLUGIN_DIR . 'assets/js/*.js' ) ?: []
	);
	$max = 0;
	foreach ( $files as $f ) {
		$max = max( $max, filemtime( $f ) );
	}
	return EVP_VERSION . '-' . $max;
}

require_once EVP_PLUGIN_DIR . 'includes/cpt.php';
require_once EVP_PLUGIN_DIR . 'includes/meta-boxes.php';
require_once EVP_PLUGIN_DIR . 'includes/single-template.php';
require_once EVP_PLUGIN_DIR . 'includes/form-helper.php';

/**
 * Enregistre le bloc « Liste d'événements ».
 */
function evp_register_blocks() {
	$version = evp_get_version();
	$block   = register_block_type( EVP_PLUGIN_DIR . 'blocks/events-list' );

	if ( ! $block ) {
		return;
	}

	$scripts = wp_scripts();
	$styles  = wp_styles();

	foreach ( array_merge( $block->editor_script_handles ?? [], $block->view_script_handles ?? [] ) as $handle ) {
		if ( isset( $scripts->registered[ $handle ] ) ) {
			$scripts->registered[ $handle ]->ver = $version;
		}
	}
	foreach ( array_merge( $block->style_handles ?? [], $block->editor_style_handles ?? [] ) as $handle ) {
		if ( isset( $styles->registered[ $handle ] ) ) {
			$styles->registered[ $handle ]->ver = $version;
		}
	}
}
add_action( 'init', 'evp_register_blocks' );

/**
 * Feuille de style front (single + archives).
 */
function evp_enqueue_front_assets() {
	if (
		is_singular( 'evenement' ) ||
		is_post_type_archive( 'evenement' ) ||
		is_tax( [ 'evenement_categorie', 'evenement_etiquette' ] )
	) {
		wp_enqueue_style(
			'evp-front',
			EVP_PLUGIN_URL . 'assets/css/events.css',
			[],
			evp_get_version()
		);
	}
}
add_action( 'wp_enqueue_scripts', 'evp_enqueue_front_assets' );

/**
 * Feuille de style admin (metabox).
 */
function evp_enqueue_admin_assets( $hook ) {
	global $post_type;
	if ( ( 'post.php' === $hook || 'post-new.php' === $hook ) && 'evenement' === $post_type ) {
		wp_enqueue_style(
			'evp-admin',
			EVP_PLUGIN_URL . 'assets/css/admin.css',
			[],
			evp_get_version()
		);
	}
}
add_action( 'admin_enqueue_scripts', 'evp_enqueue_admin_assets' );

/**
 * Activation : flush permalinks (pour que /evenement/ fonctionne).
 */
function evp_on_activation() {
	require_once EVP_PLUGIN_DIR . 'includes/cpt.php';
	evp_register_cpt();
	flush_rewrite_rules();
}
register_activation_hook( __FILE__, 'evp_on_activation' );

/**
 * Désactivation : flush permalinks.
 */
function evp_on_deactivation() {
	flush_rewrite_rules();
}
register_deactivation_hook( __FILE__, 'evp_on_deactivation' );
