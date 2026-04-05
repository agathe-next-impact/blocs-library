/**
 * View script — Typewriter animé avec fondu par caractère.
 *
 * Chaque caractère est wrappé dans un <span> individuel.
 * L'apparition et la disparition utilisent une transition CSS sur l'opacité.
 */
( function () {
	'use strict';

	var FADE_IN_MS  = 180;
	var FADE_OUT_MS = 120;

	function jitter( ms ) {
		return Math.round( ms * ( 0.7 + Math.random() * 0.6 ) );
	}

	function createCharSpan( char ) {
		var span = document.createElement( 'span' );
		span.className = 'abt-char';
		span.style.transition = 'opacity ' + FADE_IN_MS + 'ms ease-out';
		span.textContent = char === ' ' ? '\u00A0' : char;
		return span;
	}

	function initTypewriter( block ) {
		var textEl = block.querySelector( '.abt-text' );
		if ( ! textEl ) return;

		var phrases       = JSON.parse( block.dataset.phrases || '[""]' );
		var typingSpeed   = parseInt( block.dataset.typingSpeed, 10 )   || 80;
		var deletingSpeed = parseInt( block.dataset.deletingSpeed, 10 ) || 40;
		var pauseBetween  = parseInt( block.dataset.pauseBetween, 10 )  || 1500;
		var startDelay    = parseInt( block.dataset.startDelay, 10 )    || 1000;
		var loop          = block.dataset.loop !== '0';

		if ( ! phrases.length ) return;

		var phraseIndex = 0;
		var isDeleting  = false;
		var timer       = null;

		/* Les spans actifs sont gérés dans un tableau
		   pour éviter les querySelectorAll et les races. */
		var charSpans = [];

		/**
		 * Vide proprement le conteneur de tout span résiduel.
		 */
		function clearText() {
			charSpans = [];
			textEl.innerHTML = '';
		}

		function tick() {
			var phrase = phrases[ phraseIndex ] || '';

			if ( ! isDeleting ) {
				/* ---- Frappe ---- */
				var ci = charSpans.length;
				var ch = phrase[ ci ];

				if ( ch !== undefined ) {
					var span = createCharSpan( ch );
					textEl.appendChild( span );
					charSpans.push( span );

					void span.offsetWidth;
					span.style.opacity = '1';
				}

				if ( charSpans.length >= phrase.length ) {
					if ( ! loop && phraseIndex >= phrases.length - 1 ) {
						return;
					}
					isDeleting = true;
					timer = setTimeout( tick, pauseBetween );
					return;
				}

				timer = setTimeout( tick, jitter( typingSpeed ) );

			} else {
				/* ---- Effacement ---- */
				var last = charSpans.pop();

				if ( last ) {
					last.style.transition = 'opacity ' + FADE_OUT_MS + 'ms ease-in';
					last.style.opacity = '0';

					/* Retirer du DOM après le fondu. */
					( function ( el ) {
						setTimeout( function () {
							if ( el.parentNode ) el.parentNode.removeChild( el );
						}, FADE_OUT_MS );
					} )( last );
				}

				if ( charSpans.length <= 0 ) {
					isDeleting = false;
					phraseIndex = ( phraseIndex + 1 ) % phrases.length;

					/* Attendre la fin du dernier fondu, puis nettoyer
					   tout résidu avant de commencer la phrase suivante. */
					timer = setTimeout( function () {
						clearText();
						tick();
					}, FADE_OUT_MS + 100 );
					return;
				}

				timer = setTimeout( tick, jitter( deletingSpeed ) );
			}
		}

		/* ---- Démarrage ---- */
		clearText();

		if ( 'IntersectionObserver' in window ) {
			var observer = new IntersectionObserver(
				function ( entries ) {
					entries.forEach( function ( entry ) {
						if ( entry.isIntersecting ) {
							timer = setTimeout( tick, startDelay );
							observer.unobserve( entry.target );
						}
					} );
				},
				{ threshold: 0.1 }
			);
			observer.observe( block );
		} else {
			timer = setTimeout( tick, startDelay );
		}
	}

	document.addEventListener( 'DOMContentLoaded', function () {
		var blocks = document.querySelectorAll( '.wp-block-studio-typewriter' );
		blocks.forEach( initTypewriter );
	} );
} )();
