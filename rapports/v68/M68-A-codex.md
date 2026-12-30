# M68-A · Témoins et conventions

15 décembre 2026 · #106 · départ 294e075 après #105.

En v67 les trois ordres sont comparés sur tous les points, en secondes et mol/L. Le tracé relie les prédictions aux seuls temps saisis. Seul le meilleur modèle donne un graphe des résidus. Arrhenius et Van ’t Hoff fournissent déjà une régression linéaire et des écarts tabulés.

Pour −dc/dt = k cⁿ sans décalage, les intégrations donnent c = c₀ − kt, ln(c/c₀) = −kt et 1/c = 1/c₀ + kt pour n = 0, 1 et 2. La pente de ln(c) sur 0, 1 et 2 s avec 1, 0,5 et 0,25 mol/L est −ln(2). Donc k = 0,69314718056 s⁻¹ et c₀ = 1 mol/L. La même évolution en minutes donne k = 60 ln(2) min⁻¹. Le résidu est la mesure moins la prédiction, dans l’unité de concentration saisie. Tolérance absolue 10⁻⁹ sur ces témoins non bruités.

Pour une mole de gaz parfait à 300 K dans 10 L, p = nRT/V donne 249,43387854 kPa avec R = 8,314462618 J/(mol·K) et 1 kPa·L = 1 J. Doubler le volume divise p par deux. Tolérance 10⁻⁶ kPa liée à l’arrondi de R. Une isotherme décrit des états d’équilibre sans variable temporelle.
