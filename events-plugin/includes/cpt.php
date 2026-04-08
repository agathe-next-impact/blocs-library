<?php
/**
 * Custom Post Type : Événement.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Enregistre le CPT « evenement ».
 */
function evp_register_cpt() {
	$labels = [
		'name'                  => __( 'Événements', 'events-plugin' ),
		'singular_name'         => __( 'Événement', 'events-plugin' ),
		'menu_name'             => __( 'Événements', 'events-plugin' ),
		'name_admin_bar'        => __( 'Événement', 'events-plugin' ),
		'add_new'               => __( 'Ajouter', 'events-plugin' ),
		'add_new_item'          => __( 'Ajouter un événement', 'events-plugin' ),
		'new_item'              => __( 'Nouvel événement', 'events-plugin' ),
		'edit_item'             => __( 'Modifier l\'événement', 'events-plugin' ),
		'view_item'             => __( 'Voir l\'événement', 'events-plugin' ),
		'all_items'             => __( 'Tous les événements', 'events-plugin' ),
		'search_items'          => __( 'Rechercher un événement', 'events-plugin' ),
		'not_found'             => __( 'Aucun événement trouvé.', 'events-plugin' ),
		'not_found_in_trash'    => __( 'Aucun événement dans la corbeille.', 'events-plugin' ),
		'featured_image'        => __( 'Image de l\'événement', 'events-plugin' ),
		'archives'              => __( 'Archives des événements', 'events-plugin' ),
	];

	$args = [
		'labels'             => $labels,
		'public'             => true,
		'publicly_queryable' => true,
		'show_ui'            => true,
		'show_in_menu'       => true,
		'show_in_rest'       => true, // Gutenberg.
		'query_var'          => true,
		'rewrite'            => [ 'slug' => 'evenement', 'with_front' => false ],
		'capability_type'    => 'post',
		'has_archive'        => 'evenements',
		'hierarchical'       => false,
		'menu_position'      => 20,
		'menu_icon'          => 'dashicons-calendar-alt',
		'supports'           => [ 'title', 'editor', 'excerpt', 'thumbnail', 'revisions', 'custom-fields' ],
	];

	register_post_type( 'evenement', $args );

	// Taxonomie hiérarchique « Catégorie d'événement ».
	register_taxonomy(
		'evenement_categorie',
		'evenement',
		[
			'labels'            => [
				'name'              => __( 'Catégories d\'événements', 'events-plugin' ),
				'singular_name'     => __( 'Catégorie d\'événement', 'events-plugin' ),
				'menu_name'         => __( 'Catégories', 'events-plugin' ),
				'all_items'         => __( 'Toutes les catégories', 'events-plugin' ),
				'parent_item'       => __( 'Catégorie parente', 'events-plugin' ),
				'parent_item_colon' => __( 'Catégorie parente :', 'events-plugin' ),
				'edit_item'         => __( 'Modifier la catégorie', 'events-plugin' ),
				'update_item'       => __( 'Mettre à jour la catégorie', 'events-plugin' ),
				'add_new_item'      => __( 'Ajouter une catégorie', 'events-plugin' ),
				'new_item_name'     => __( 'Nouveau nom de catégorie', 'events-plugin' ),
				'search_items'      => __( 'Rechercher une catégorie', 'events-plugin' ),
			],
			'hierarchical'      => true,
			'show_ui'           => true,
			'show_admin_column' => true,
			'show_in_rest'      => true,
			'query_var'         => true,
			'rewrite'           => [ 'slug' => 'categorie-evenement', 'with_front' => false ],
		]
	);

	// Taxonomie non-hiérarchique « Étiquette d'événement » (tags).
	register_taxonomy(
		'evenement_etiquette',
		'evenement',
		[
			'labels'            => [
				'name'                       => __( 'Étiquettes d\'événements', 'events-plugin' ),
				'singular_name'              => __( 'Étiquette d\'événement', 'events-plugin' ),
				'menu_name'                  => __( 'Étiquettes', 'events-plugin' ),
				'all_items'                  => __( 'Toutes les étiquettes', 'events-plugin' ),
				'edit_item'                  => __( 'Modifier l\'étiquette', 'events-plugin' ),
				'update_item'                => __( 'Mettre à jour l\'étiquette', 'events-plugin' ),
				'add_new_item'               => __( 'Ajouter une étiquette', 'events-plugin' ),
				'new_item_name'              => __( 'Nouveau nom d\'étiquette', 'events-plugin' ),
				'search_items'               => __( 'Rechercher une étiquette', 'events-plugin' ),
				'popular_items'              => __( 'Étiquettes populaires', 'events-plugin' ),
				'separate_items_with_commas' => __( 'Séparer les étiquettes par des virgules', 'events-plugin' ),
				'add_or_remove_items'        => __( 'Ajouter ou supprimer des étiquettes', 'events-plugin' ),
				'choose_from_most_used'      => __( 'Choisir parmi les plus utilisées', 'events-plugin' ),
			],
			'hierarchical'      => false,
			'show_ui'           => true,
			'show_admin_column' => true,
			'show_in_rest'      => true,
			'query_var'         => true,
			'rewrite'           => [ 'slug' => 'etiquette-evenement', 'with_front' => false ],
		]
	);
}
add_action( 'init', 'evp_register_cpt' );

/**
 * Colonnes personnalisées dans la liste admin.
 */
function evp_admin_columns( $columns ) {
	$new = [];
	foreach ( $columns as $key => $label ) {
		$new[ $key ] = $label;
		if ( 'title' === $key ) {
			$new['evp_date']     = __( 'Date', 'events-plugin' );
			$new['evp_location'] = __( 'Lieu', 'events-plugin' );
			$new['evp_price']    = __( 'Prix', 'events-plugin' );
		}
	}
	return $new;
}
add_filter( 'manage_evenement_posts_columns', 'evp_admin_columns' );

/**
 * Contenu des colonnes personnalisées.
 */
function evp_admin_columns_content( $column, $post_id ) {
	switch ( $column ) {
		case 'evp_date':
			$date = get_post_meta( $post_id, '_evp_event_date', true );
			if ( $date ) {
				echo esc_html( date_i18n( 'j M Y', strtotime( $date ) ) );
				$time = get_post_meta( $post_id, '_evp_event_time', true );
				if ( $time ) {
					echo ' — ' . esc_html( $time );
				}
			} else {
				echo '—';
			}
			break;

		case 'evp_location':
			$loc = get_post_meta( $post_id, '_evp_event_location', true );
			echo $loc ? esc_html( $loc ) : '—';
			break;

		case 'evp_price':
			$price = get_post_meta( $post_id, '_evp_event_price', true );
			if ( '' === $price || null === $price ) {
				echo '—';
			} elseif ( '0' === (string) $price || 0 === (int) $price ) {
				echo esc_html__( 'Gratuit', 'events-plugin' );
			} else {
				echo esc_html( number_format_i18n( (float) $price, 2 ) . ' €' );
			}
			break;
	}
}
add_action( 'manage_evenement_posts_custom_column', 'evp_admin_columns_content', 10, 2 );

/**
 * Rendre la colonne date triable.
 */
function evp_sortable_columns( $columns ) {
	$columns['evp_date'] = 'evp_date';
	return $columns;
}
add_filter( 'manage_edit-evenement_sortable_columns', 'evp_sortable_columns' );

/**
 * Tri par date d'événement.
 */
function evp_sort_by_event_date( $query ) {
	if ( ! is_admin() || ! $query->is_main_query() ) {
		return;
	}
	if ( 'evp_date' === $query->get( 'orderby' ) ) {
		$query->set( 'meta_key', '_evp_event_date' );
		$query->set( 'orderby', 'meta_value' );
	}
}
add_action( 'pre_get_posts', 'evp_sort_by_event_date' );
