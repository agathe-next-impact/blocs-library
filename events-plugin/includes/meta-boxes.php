<?php
/**
 * Metabox d'administration : champs personnalisés de l'événement.
 */

defined( 'ABSPATH' ) || exit;

/**
 * Enregistre la metabox.
 */
function evp_add_meta_boxes() {
	add_meta_box(
		'evp_event_details',
		__( 'Détails de l\'événement', 'events-plugin' ),
		'evp_render_meta_box',
		'evenement',
		'normal',
		'high'
	);
}
add_action( 'add_meta_boxes', 'evp_add_meta_boxes' );

/**
 * Rendu de la metabox.
 *
 * @param WP_Post $post Le post courant.
 */
function evp_render_meta_box( $post ) {
	wp_nonce_field( 'evp_save_meta', 'evp_meta_nonce' );

	$date     = get_post_meta( $post->ID, '_evp_event_date', true );
	$end_date = get_post_meta( $post->ID, '_evp_event_end_date', true );
	$time     = get_post_meta( $post->ID, '_evp_event_time', true );
	$location = get_post_meta( $post->ID, '_evp_event_location', true );
	$address  = get_post_meta( $post->ID, '_evp_event_address', true );
	$price    = get_post_meta( $post->ID, '_evp_event_price', true );
	$capacity = get_post_meta( $post->ID, '_evp_event_capacity', true );
	$form_src = get_post_meta( $post->ID, '_evp_event_form_source', true );
	$form_id  = get_post_meta( $post->ID, '_evp_event_form_id', true );
	$form_sc  = get_post_meta( $post->ID, '_evp_event_form_shortcode', true );

	if ( ! $form_src ) {
		$form_src = 'auto';
	}
	?>
	<div class="evp-metabox">

		<h3><?php esc_html_e( 'Date & horaire', 'events-plugin' ); ?></h3>
		<div class="evp-row">
			<p class="evp-field">
				<label for="evp_event_date"><strong><?php esc_html_e( 'Date de début', 'events-plugin' ); ?></strong></label>
				<input type="date" id="evp_event_date" name="evp_event_date" value="<?php echo esc_attr( $date ); ?>" />
			</p>

			<p class="evp-field">
				<label for="evp_event_end_date"><strong><?php esc_html_e( 'Date de fin (optionnel)', 'events-plugin' ); ?></strong></label>
				<input type="date" id="evp_event_end_date" name="evp_event_end_date" value="<?php echo esc_attr( $end_date ); ?>" />
			</p>

			<p class="evp-field">
				<label for="evp_event_time"><strong><?php esc_html_e( 'Horaire', 'events-plugin' ); ?></strong></label>
				<input type="text" id="evp_event_time" name="evp_event_time" value="<?php echo esc_attr( $time ); ?>" placeholder="<?php esc_attr_e( 'Ex : 19h30 — 22h00', 'events-plugin' ); ?>" />
			</p>
		</div>

		<h3><?php esc_html_e( 'Lieu', 'events-plugin' ); ?></h3>
		<div class="evp-row">
			<p class="evp-field">
				<label for="evp_event_location"><strong><?php esc_html_e( 'Nom du lieu', 'events-plugin' ); ?></strong></label>
				<input type="text" id="evp_event_location" name="evp_event_location" value="<?php echo esc_attr( $location ); ?>" placeholder="<?php esc_attr_e( 'Ex : Salle des fêtes', 'events-plugin' ); ?>" />
			</p>

			<p class="evp-field evp-field--wide">
				<label for="evp_event_address"><strong><?php esc_html_e( 'Adresse complète', 'events-plugin' ); ?></strong></label>
				<input type="text" id="evp_event_address" name="evp_event_address" value="<?php echo esc_attr( $address ); ?>" placeholder="<?php esc_attr_e( '12 rue des Lilas, 75000 Paris', 'events-plugin' ); ?>" />
			</p>
		</div>

		<h3><?php esc_html_e( 'Tarif & capacité', 'events-plugin' ); ?></h3>
		<div class="evp-row">
			<p class="evp-field">
				<label for="evp_event_price"><strong><?php esc_html_e( 'Prix (€)', 'events-plugin' ); ?></strong></label>
				<input type="number" step="0.01" min="0" id="evp_event_price" name="evp_event_price" value="<?php echo esc_attr( $price ); ?>" placeholder="0.00" />
				<small><?php esc_html_e( 'Laisser vide ou 0 pour un événement gratuit.', 'events-plugin' ); ?></small>
			</p>

			<p class="evp-field">
				<label for="evp_event_capacity"><strong><?php esc_html_e( 'Nombre de places', 'events-plugin' ); ?></strong></label>
				<input type="number" min="0" step="1" id="evp_event_capacity" name="evp_event_capacity" value="<?php echo esc_attr( $capacity ); ?>" placeholder="<?php esc_attr_e( 'Illimité', 'events-plugin' ); ?>" />
			</p>
		</div>

		<h3><?php esc_html_e( 'Formulaire d\'inscription', 'events-plugin' ); ?></h3>
		<p class="description">
			<?php
			esc_html_e( 'Le plugin recommande Forminator (gratuit, gère Stripe et PayPal nativement). Contact Form 7 et WPForms sont également supportés.', 'events-plugin' );
			?>
		</p>

		<p class="evp-field">
			<label for="evp_event_form_source"><strong><?php esc_html_e( 'Plugin de formulaire', 'events-plugin' ); ?></strong></label>
			<select id="evp_event_form_source" name="evp_event_form_source">
				<option value="auto" <?php selected( $form_src, 'auto' ); ?>><?php esc_html_e( 'Détection automatique', 'events-plugin' ); ?></option>
				<option value="forminator" <?php selected( $form_src, 'forminator' ); ?>>Forminator</option>
				<option value="cf7" <?php selected( $form_src, 'cf7' ); ?>>Contact Form 7</option>
				<option value="wpforms" <?php selected( $form_src, 'wpforms' ); ?>>WPForms</option>
				<option value="shortcode" <?php selected( $form_src, 'shortcode' ); ?>><?php esc_html_e( 'Shortcode personnalisé', 'events-plugin' ); ?></option>
				<option value="none" <?php selected( $form_src, 'none' ); ?>><?php esc_html_e( 'Aucun (désactiver)', 'events-plugin' ); ?></option>
			</select>
		</p>

		<p class="evp-field">
			<label for="evp_event_form_id"><strong><?php esc_html_e( 'ID du formulaire', 'events-plugin' ); ?></strong></label>
			<input type="number" id="evp_event_form_id" name="evp_event_form_id" value="<?php echo esc_attr( $form_id ); ?>" min="0" />
			<small><?php esc_html_e( 'Utilisé pour Forminator / CF7 / WPForms.', 'events-plugin' ); ?></small>
		</p>

		<p class="evp-field evp-field--wide">
			<label for="evp_event_form_shortcode"><strong><?php esc_html_e( 'Shortcode personnalisé', 'events-plugin' ); ?></strong></label>
			<input type="text" id="evp_event_form_shortcode" name="evp_event_form_shortcode" value="<?php echo esc_attr( $form_sc ); ?>" placeholder='<?php echo esc_attr( '[forminator_form id="123"]' ); ?>' />
			<small><?php esc_html_e( 'Si renseigné et que la source est « Shortcode », ce shortcode sera utilisé tel quel.', 'events-plugin' ); ?></small>
		</p>

		<?php
		// Détection installations actives.
		$detected = [];
		if ( class_exists( 'Forminator' ) || defined( 'FORMINATOR_VERSION' ) ) {
			$detected[] = 'Forminator';
		}
		if ( defined( 'WPCF7_VERSION' ) ) {
			$detected[] = 'Contact Form 7';
		}
		if ( defined( 'WPFORMS_VERSION' ) ) {
			$detected[] = 'WPForms';
		}

		if ( empty( $detected ) ) {
			echo '<p class="notice notice-warning" style="padding:8px 12px;">';
			esc_html_e( 'Aucun plugin de formulaire détecté. Pour gérer une inscription payante, installez ', 'events-plugin' );
			echo '<a href="' . esc_url( admin_url( 'plugin-install.php?s=forminator&tab=search&type=term' ) ) . '"><strong>Forminator</strong></a> ';
			esc_html_e( '(gratuit, Stripe & PayPal inclus).', 'events-plugin' );
			echo '</p>';
		} else {
			echo '<p class="notice notice-success" style="padding:8px 12px;">';
			echo esc_html__( 'Plugin(s) détecté(s) : ', 'events-plugin' ) . esc_html( implode( ', ', $detected ) );
			echo '</p>';
		}
		?>
	</div>
	<?php
}

/**
 * Sauvegarde des champs.
 *
 * @param int $post_id ID du post.
 */
function evp_save_meta( $post_id ) {
	if ( ! isset( $_POST['evp_meta_nonce'] ) ||
	     ! wp_verify_nonce( $_POST['evp_meta_nonce'], 'evp_save_meta' ) ) {
		return;
	}

	if ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) {
		return;
	}

	if ( ! current_user_can( 'edit_post', $post_id ) ) {
		return;
	}

	$fields = [
		'_evp_event_date'          => 'evp_event_date',
		'_evp_event_end_date'      => 'evp_event_end_date',
		'_evp_event_time'          => 'evp_event_time',
		'_evp_event_location'      => 'evp_event_location',
		'_evp_event_address'       => 'evp_event_address',
		'_evp_event_price'         => 'evp_event_price',
		'_evp_event_capacity'      => 'evp_event_capacity',
		'_evp_event_form_source'   => 'evp_event_form_source',
		'_evp_event_form_id'       => 'evp_event_form_id',
		'_evp_event_form_shortcode'=> 'evp_event_form_shortcode',
	];

	foreach ( $fields as $meta_key => $field ) {
		if ( ! isset( $_POST[ $field ] ) ) {
			continue;
		}
		$value = wp_unslash( $_POST[ $field ] );

		switch ( $meta_key ) {
			case '_evp_event_form_shortcode':
				// On garde les crochets, mais on nettoie le HTML.
				$value = wp_kses_post( $value );
				break;

			case '_evp_event_price':
				$value = ( '' === $value ) ? '' : (string) floatval( $value );
				break;

			case '_evp_event_capacity':
			case '_evp_event_form_id':
				$value = ( '' === $value ) ? '' : (string) absint( $value );
				break;

			default:
				$value = sanitize_text_field( $value );
		}

		update_post_meta( $post_id, $meta_key, $value );
	}
}
add_action( 'save_post_evenement', 'evp_save_meta' );
