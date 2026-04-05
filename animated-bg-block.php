<?php
/**
 * Plugin Name:       Animated Blocks — Taches & Typewriter
 * Description:       Blocs Gutenberg : fond SVG animé (taches de peinture) et effet machine à écrire synchronisé.
 * Version:           1.2.0
 * Requires at least: 6.4
 * Requires PHP:      8.0
 * Author:            Studio
 * License:           GPL-2.0-or-later
 * Text Domain:       animated-bg-block
 */

defined( 'ABSPATH' ) || exit;

define( 'ABB_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'ABB_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

/**
 * Version dynamique basée sur la date de modification des fichiers sources.
 */
function abb_get_version() {
	$files = array_merge(
		glob( ABB_PLUGIN_DIR . 'src/*.{js,css}', GLOB_BRACE ) ?: [],
		glob( ABB_PLUGIN_DIR . 'typewriter/*.{js,css}', GLOB_BRACE ) ?: [],
		glob( ABB_PLUGIN_DIR . 'rotating/*.{js,css}', GLOB_BRACE ) ?: []
	);
	$max = 0;
	foreach ( $files as $f ) {
		$max = max( $max, filemtime( $f ) );
	}
	return '1.2.0-' . $max;
}

/**
 * Cache-bust un bloc enregistré.
 */
function abb_bust_block_assets( $block, $version ) {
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

/**
 * Enregistre tous les blocs du plugin.
 */
function abb_register_blocks() {
	$version = abb_get_version();

	// Bloc 1 : Fond animé (taches de peinture).
	$bg = register_block_type( ABB_PLUGIN_DIR . 'src' );
	abb_bust_block_assets( $bg, $version );

	// Bloc 2 : Typewriter.
	$tw = register_block_type( ABB_PLUGIN_DIR . 'typewriter' );
	abb_bust_block_assets( $tw, $version );

	// Bloc 3 : Rotating text.
	$rt = register_block_type( ABB_PLUGIN_DIR . 'rotating' );
	abb_bust_block_assets( $rt, $version );

	// Bloc 4 : Watercolor background.
	$wc = register_block_type( ABB_PLUGIN_DIR . 'watercolor' );
	abb_bust_block_assets( $wc, $version );
}
add_action( 'init', 'abb_register_blocks' );

/**
 * Vider tous les caches à l'activation / mise à jour du plugin.
 */
function abb_flush_all_caches() {
	if ( function_exists( 'opcache_invalidate' ) ) {
		$files = array_merge(
			glob( ABB_PLUGIN_DIR . 'src/*.php' ) ?: [],
			glob( ABB_PLUGIN_DIR . 'typewriter/*.php' ) ?: [],
			glob( ABB_PLUGIN_DIR . 'rotating/*.php' ) ?: []
		);
		foreach ( $files as $f ) {
			opcache_invalidate( $f, true );
		}
	}

	wp_cache_flush();

	if ( function_exists( 'rocket_clean_domain' ) )    rocket_clean_domain();
	if ( function_exists( 'w3tc_flush_all' ) )          w3tc_flush_all();
	if ( function_exists( 'wp_cache_clear_cache' ) )    wp_cache_clear_cache();
	if ( class_exists( 'LiteSpeed\Purge' ) )            do_action( 'litespeed_purge_all' );
	if ( class_exists( 'autoptimizeCache' ) )            autoptimizeCache::clearall();
	if ( class_exists( 'Cache_Enabler' ) )               Cache_Enabler::clear_total_cache();
}
register_activation_hook( __FILE__, 'abb_flush_all_caches' );
register_deactivation_hook( __FILE__, 'abb_flush_all_caches' );
