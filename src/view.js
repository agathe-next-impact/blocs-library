/**
 * View script — s'exécute côté front uniquement.
 *
 * - Bouton « Rejouer » : relance l'animation pop.
 * - Intersection Observer : déclenche l'animation quand le bloc entre dans le viewport.
 *
 * IMPORTANT : on utilise `animationName` (pas le shorthand `animation`)
 * pour ne pas écraser les `animation-delay` définis en inline sur chaque <g>.
 */
( function () {
	'use strict';

	/**
	 * Relance l'animation sur tous les blobs sans toucher à animation-delay.
	 */
	function replayBlobs( blobs ) {
		blobs.forEach( function ( el ) {
			el.style.animationName = 'none';
		} );

		// Un seul reflow suffit pour tout le lot.
		void document.documentElement.offsetWidth;

		blobs.forEach( function ( el ) {
			el.style.animationName = '';
		} );
	}

	document.addEventListener( 'DOMContentLoaded', function () {
		var blocks = document.querySelectorAll( '.wp-block-studio-animated-bg' );

		blocks.forEach( function ( block ) {
			var blobs = block.querySelectorAll( '.abb-b' );
			if ( ! blobs.length ) return;

			/* ---------- Bouton Rejouer ---------- */
			var btn = block.querySelector( '.abb-replay-btn' );
			if ( btn ) {
				btn.addEventListener( 'click', function () {
					replayBlobs( blobs );
				} );
			}

			/* ---------- Intersection Observer ---------- */
			if ( 'IntersectionObserver' in window ) {

				// Pause l'animation tant que le bloc n'est pas visible.
				blobs.forEach( function ( el ) {
					el.style.animationPlayState = 'paused';
				} );

				var observer = new IntersectionObserver(
					function ( entries ) {
						entries.forEach( function ( entry ) {
							if ( entry.isIntersecting ) {
								// Libérer le playState puis relancer.
								blobs.forEach( function ( el ) {
									el.style.animationPlayState = '';
								} );
								replayBlobs( blobs );
								observer.unobserve( entry.target );
							}
						} );
					},
					{ threshold: 0.15 }
				);

				observer.observe( block );
			}
		} );
	} );
} )();
