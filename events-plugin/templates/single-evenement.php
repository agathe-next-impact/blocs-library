<?php
/**
 * Template single — Événement.
 *
 * Surchargeable depuis le thème (placer un fichier `single-evenement.php` à la racine du thème).
 */

defined( 'ABSPATH' ) || exit;

get_header();

while ( have_posts() ) :
	the_post();

	$post_id  = get_the_ID();
	$date     = evp_format_event_date( $post_id );
	$time     = get_post_meta( $post_id, '_evp_event_time', true );
	$location = get_post_meta( $post_id, '_evp_event_location', true );
	$address  = get_post_meta( $post_id, '_evp_event_address', true );
	$tiers    = evp_get_event_tiers( $post_id );
	$capacity = get_post_meta( $post_id, '_evp_event_capacity', true );
	$form     = evp_get_registration_form( $post_id );
	?>

	<article id="post-<?php the_ID(); ?>" <?php post_class( 'evp-single' ); ?>>

		<header class="evp-single__header">
			<?php if ( has_post_thumbnail() ) : ?>
				<div class="evp-single__cover">
					<?php the_post_thumbnail( 'large' ); ?>
				</div>
			<?php endif; ?>

			<div class="evp-single__heading">
				<?php
				$terms = get_the_terms( $post_id, 'evenement_categorie' );
				if ( $terms && ! is_wp_error( $terms ) ) :
					?>
					<p class="evp-single__categories">
						<?php
						$labels = [];
						foreach ( $terms as $t ) {
							$labels[] = '<a href="' . esc_url( get_term_link( $t ) ) . '">' . esc_html( $t->name ) . '</a>';
						}
						echo wp_kses_post( implode( ', ', $labels ) );
						?>
					</p>
				<?php endif; ?>

				<?php
				$etiquettes = get_the_terms( $post_id, 'evenement_etiquette' );
				if ( $etiquettes && ! is_wp_error( $etiquettes ) ) :
					?>
					<ul class="evp-single__tags">
						<?php foreach ( $etiquettes as $et ) : ?>
							<li>
								<a href="<?php echo esc_url( get_term_link( $et ) ); ?>">#<?php echo esc_html( $et->name ); ?></a>
							</li>
						<?php endforeach; ?>
					</ul>
				<?php endif; ?>

				<h1 class="evp-single__title"><?php the_title(); ?></h1>

				<?php if ( $date ) : ?>
					<p class="evp-single__date">
						<span class="dashicons dashicons-calendar-alt" aria-hidden="true"></span>
						<?php echo esc_html( $date ); ?>
						<?php if ( $time ) : ?>
							<span class="evp-single__time"> · <?php echo esc_html( $time ); ?></span>
						<?php endif; ?>
					</p>
				<?php endif; ?>
			</div>
		</header>

		<div class="evp-single__layout">

			<div class="evp-single__content">
				<?php the_content(); ?>
			</div>

			<aside class="evp-single__sidebar">
				<div class="evp-single__infos">
					<h2><?php esc_html_e( 'Informations pratiques', 'events-plugin' ); ?></h2>

					<?php if ( $date ) : ?>
						<p>
							<strong><?php esc_html_e( 'Date', 'events-plugin' ); ?> :</strong><br />
							<?php echo esc_html( $date ); ?>
							<?php if ( $time ) : ?>
								<br /><?php echo esc_html( $time ); ?>
							<?php endif; ?>
						</p>
					<?php endif; ?>

					<?php if ( $location || $address ) : ?>
						<p>
							<strong><?php esc_html_e( 'Lieu', 'events-plugin' ); ?> :</strong><br />
							<?php echo esc_html( $location ); ?>
							<?php if ( $address ) : ?>
								<br /><?php echo esc_html( $address ); ?>
							<?php endif; ?>
						</p>
					<?php endif; ?>

					<?php if ( ! empty( $tiers ) ) : ?>
						<div class="evp-single__tiers">
							<strong>
								<?php
								echo esc_html(
									1 === count( $tiers )
										? __( 'Tarif', 'events-plugin' )
										: __( 'Tarifs', 'events-plugin' )
								);
								?> :
							</strong>
							<ul>
								<?php foreach ( $tiers as $tier ) : ?>
									<li>
										<span class="evp-single__tier-label"><?php echo esc_html( $tier['label'] ); ?></span>
										<span class="evp-single__tier-amount"><?php echo esc_html( evp_format_amount( $tier['amount'] ) ); ?></span>
									</li>
								<?php endforeach; ?>
							</ul>
						</div>
					<?php endif; ?>

					<?php if ( $capacity ) : ?>
						<p>
							<strong><?php esc_html_e( 'Places disponibles', 'events-plugin' ); ?> :</strong><br />
							<?php echo esc_html( $capacity ); ?>
						</p>
					<?php endif; ?>
				</div>
			</aside>
		</div>

		<?php if ( $form ) : ?>
			<section id="inscription" class="evp-single__registration">
				<h2><?php esc_html_e( 'Inscription en ligne', 'events-plugin' ); ?></h2>
				<div class="evp-single__form">
					<?php echo $form; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped — sortie déjà sécurisée par les plugins de formulaire. ?>
				</div>
			</section>
		<?php endif; ?>

	</article>

	<?php
endwhile;

get_footer();
