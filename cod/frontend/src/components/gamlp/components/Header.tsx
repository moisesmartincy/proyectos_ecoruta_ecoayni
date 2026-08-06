/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export default function Header() {
  return (
    <header id="gamlp-header" className="relative h-[56px] w-full bg-natural-dark text-natural-bg px-4 flex items-center justify-between border-b border-natural-stone/20 sticky top-0 z-[60] shadow-md">
      <div className="flex items-center space-x-3">
        <div className="bg-natural-sage text-natural-bg font-display font-bold px-3 py-1 rounded text-xs tracking-wider border border-natural-stone/40">
          GAMLP
        </div>
        <div>
          <h1 className="font-display font-bold text-sm md:text-base tracking-tight text-white">
            Sistema de Gestion de Incidencias
          </h1>
          <p className="text-[10px] text-natural-stone font-mono uppercase tracking-widest hidden md:block">
            Supervision Urbana - La Paz Limpia
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <div className="hidden md:flex items-center space-x-2 bg-natural-bg/5 px-3 py-1 rounded-full border border-natural-stone/20">
          <div className="w-5 h-5 rounded-full bg-natural-sage flex items-center justify-center text-[10px] font-bold text-natural-bg">
            CM
          </div>
          <span className="text-xs text-natural-stone font-mono">carlos.mendoza (Alcaldia)</span>
        </div>
      </div>
    </header>
  );
}
