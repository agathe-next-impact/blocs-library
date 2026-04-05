/**
 * View script — Fond aquarelle.
 * Déclenche l'animation au scroll + bouton Rejouer.
 * Utilise animationName (pas le shorthand) pour préserver les delays inline.
 */
( function () {
	'use strict';

	function replayStrokes( strokes ) {
		strokes.forEach( function ( el ) {
			el.style.animationName = 'none';
		} );
		void document.documentElement.offsetWidth;
		strokes.forEach( function ( el ) {
			el.style.animationName = '';
		} );
	}

	document.addEventListener( 'DOMContentLoaded', function () {
		var blocks = document.querySelectorAll( '.wp-block-studio-watercolor-bg' );

		blocks.forEach( function ( block ) {
			var strokes = block.querySelectorAll( '.wc-stroke' );
			if ( ! strokes.length ) return;

			/* ---- Bouton Rejouer ---- */
			var btn = block.querySelector( '.wc-replay-btn' );
			if ( btn ) {
				btn.addEventListener( 'click', function () {
					replayStrokes( strokes );
				} );
			}

			/* ---- Intersection Observer ---- */
			if ( 'IntersectionObserver' in window ) {
				strokes.forEach( function ( el ) {
					el.style.animationPlayState = 'paused';
				} );

				var observer = new IntersectionObserver(
					function ( entries ) {
						entries.forEach( function ( entry ) {
							if ( entry.isIntersecting ) {
								strokes.forEach( function ( el ) {
									el.style.animationPlayState = '';
								} );
								replayStrokes( strokes );
								observer.unobserve( entry.target );
							}
						} );
					},
					{ threshold: 0.1 }
				);
				observer.observe( block );
			}
		} );
	} );
} )();
