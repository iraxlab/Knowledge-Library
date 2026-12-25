/* Line sketches for each life area. Flat colours from the palette, no gradients. */
(function(){
const S=(b)=>'<svg viewBox="0 0 96 72" aria-hidden="true" focusable="false">'+b+'</svg>';
window.SK={
health:S('<path class="f" d="M48 62C20 44 14 30 14 22a14 14 0 0 1 26-7l8 9 8-9a14 14 0 0 1 26 7c0 8-6 22-34 40z"/><path class="a" d="M16 36h16l5-10 8 20 6-14 4 4h22"/>'),
money:S('<ellipse class="f" cx="34" cy="52" rx="20" ry="7"/><path d="M14 52v-8c0 4 9 7 20 7s20-3 20-7v8"/><ellipse class="f" cx="34" cy="40" rx="20" ry="7"/><path d="M14 40v-8c0 4 9 7 20 7s20-3 20-7v8"/><circle class="f" cx="66" cy="30" r="15"/><path class="a" d="M66 21v18M71 25c-1-3-9-3-9 1s9 2 9 6-8 4-10 1"/>'),
career:S('<rect class="f" x="14" y="26" width="68" height="38" rx="6"/><path d="M36 26v-6a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v6M14 42h68"/><rect class="a" x="43" y="38" width="10" height="9" rx="2"/>'),
love:S('<path class="f" d="M36 58C14 44 10 33 10 27a11 11 0 0 1 21-5l5 6 5-6a11 11 0 0 1 21 5c0 6-4 17-26 31z"/><path class="a f" d="M64 62C46 50 42 42 42 36a9 9 0 0 1 17-4l5 5 5-5a9 9 0 0 1 17 4c0 6-4 14-22 26z" transform="translate(4 -4) scale(.92)"/>'),
family:S('<circle class="f" cx="26" cy="18" r="7"/><path d="M26 25v20M16 50l10-9 10 9M26 45v17M20 62h12"/><circle class="f" cx="62" cy="18" r="7"/><path d="M62 25v20M52 50l10-9 10 9M62 45v17M56 62h12"/><circle class="a f" cx="44" cy="40" r="5"/><path class="a" d="M44 45v10M38 49l6-3 6 3M40 62l4-7 4 7"/>'),
friends:S('<circle class="f" cx="28" cy="20" r="8"/><path d="M28 28v18M14 56l14-10 14 10M16 36l12 4"/><circle class="f" cx="68" cy="20" r="8"/><path d="M68 28v18M54 56l14-10 14 10M80 36l-12 4"/><path class="a" d="M30 40c6 6 14 6 20 0s12-6 18 0"/>'),
growth:S('<path d="M8 62h80"/><path d="M48 62V30"/><path class="f" d="M48 42C36 42 28 34 28 24c10 0 20 6 20 18z"/><path class="a f" d="M48 34c0-12 8-20 20-20 0 12-8 20-20 20z"/><path d="M40 62c0-6 4-8 8-8s8 2 8 8"/>'),
knowledge:S('<path class="f" d="M48 20c-8-6-22-6-34-2v40c12-4 26-4 34 2 8-6 22-6 34-2V18c-12-4-26-4-34 2z"/><path d="M48 20v40"/><path class="a" d="M22 28c6-1 12 0 18 2M22 36c6-1 12 0 18 2M56 30c6-2 12-3 18-2M56 38c6-2 12-3 18-2"/>'),
fun:S('<ellipse class="f" cx="48" cy="28" rx="17" ry="20"/><path d="M48 48l-3 6h6z"/><path class="a" d="M48 54c-4 6 6 8 0 16"/><path d="M38 18c2-4 6-6 10-6"/><circle class="a" cx="16" cy="22" r="2"/><circle class="a" cx="80" cy="16" r="2"/><path class="a" d="M80 40l3 5M14 44l-4 4"/>'),
home:S('<path class="f" d="M14 36L48 10l34 26v26H14z"/><path d="M8 38L48 6l40 32"/><rect class="a f" x="40" y="40" width="16" height="22"/><rect class="f" x="20" y="40" width="12" height="12"/><path d="M26 40v12M20 46h12"/>'),
car:S('<path class="f" d="M8 50V40c0-3 2-5 5-6l12-3 10-12h22l12 12 12 3c3 1 5 3 5 6v10z"/><path d="M33 19l-7 12h42L58 19z"/><circle class="f" cx="26" cy="52" r="8"/><circle class="a f" cx="70" cy="52" r="8"/><circle cx="26" cy="52" r="2"/><circle cx="70" cy="52" r="2"/>'),
body:S('<circle class="f" cx="48" cy="12" r="7"/><path d="M48 19v22M48 28L24 14M48 28l24-14M48 41L34 62M48 41l14 21"/><path class="a" d="M22 8c-4 4-4 10 0 14M74 8c4 4 4 10 0 14"/>'),
dreams:S('<path class="f" d="M62 10a26 26 0 1 0 12 46 22 22 0 0 1-12-46z"/><path class="a" d="M24 18l2 5 5 1-4 4 1 5-4-3-5 3 2-5-4-4 5-1z"/><circle class="a" cx="80" cy="18" r="2"/><circle class="a" cx="18" cy="52" r="2"/><path class="a" d="M82 40l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"/>'),
spirit:S('<path class="f" d="M48 58C40 48 36 38 48 22c12 16 8 26 0 36z"/><path class="f" d="M48 58C34 56 22 46 20 34c12 0 22 8 28 24z"/><path class="f" d="M48 58c14-2 26-12 28-24-12 0-22 8-28 24z"/><path d="M12 62h72"/><circle class="a" cx="48" cy="10" r="3"/><path class="a" d="M48 2v2M38 6l2 2M58 6l-2 2"/>'),
year:S('<rect class="f" x="12" y="14" width="72" height="50" rx="6"/><path d="M12 28h72M30 8v12M66 8v12"/><path class="a" d="M24 38h10M42 38h10M60 38h10M24 48h10M42 48h10"/><circle class="a f" cx="65" cy="50" r="6"/>')
};
})();
