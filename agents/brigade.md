# Livrer les tâches par brigade

brigade est l'outil du propriétaire qui livre, sur sa machine et sans session, les tâches `todo` du corpus de `master`.
Ses commandes et son fonctionnement sont dans son wiki, <https://github.com/delairec/brigade/wiki>, et n'ont pas de
copie ici : ce fichier ne dit que ce qui est propre à ce projet.

## Ce que brigade porte, ce qui reste à une session

| brigade porte                                                                           | Une session porte                                                                                |
|-----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| la branche et le worktree d'une tâche `todo`, sa pull request, sa promotion             | écrire et raffiner une tâche, la passer `todo` par une pull request que tu fusionnes             |
| la branche d'un milestone `active`, la fusion des pull requests de ses tâches dans elle | planifier un milestone, le passer `planned` → `active` par une pull request                      |
| la revue de ces pull requests, leurs corrections, leur rebase                           | `/awawa-pr-review` et `/awawa-usage-report` sur une pull request que tu nommes                   |
| la pull request d'un milestone vers `master`, dont le commit `STATUS reached`           | la passe de nettoyage, une release, une pull request de Dependabot, tout ce qui n'a pas de tâche |

La fusion dans `master` reste au propriétaire dans tous les cas. Une session ne livre une tâche `todo` que si brigade ne
la prend pas : projet non enregistré, ou en pause.

**Ratifier une tâche, c'est la lancer.** Une tâche `todo` qui ne nomme aucun `MILESTONE` part de `master` au tick qui
suit sa fusion. Avant de la passer `todo` :

- `TYPE` est écrit ; une tâche de `TYPE fix` nomme dans `CORRECTS` la pull request qu'elle corrige ;
- une tâche qui doit attendre nomme un milestone, et ce milestone reste `planned` jusqu'à ce que tu veuilles le livrer.

**Une session ne crée jamais la branche d'un milestone** : brigade refuse celle qu'il n'a pas coupée lui-même.

## Enregistrer le projet

**D'abord, verrouiller les worktrees à garder** (`git worktree lock <chemin>`) : même projet en pause, chaque tick
retire les branches locales dont la pull request est fusionnée ou fermée, avec leur worktree propre, fichiers ignorés
par git compris.

Puis, une fois, par le propriétaire, depuis le checkout principal, à jour de `master` :

```
brigade project add . --name planet_crafter_save_tools --corpus-mode control --corpus docs \
  && brigade project pause planet_crafter_save_tools
```

La pause empêche tout lancement tant que les deux réglages suivants, qu'aucune commande de brigade n'écrit, ne sont pas
posés dans `projects.awawa` du registre (`~/.config/brigade/` par défaut). Dans l'entité `PROJECT`, le scan de
confidentialité refuse tout identifiant de compte Steam sauf ceux de la famille synthétique
(@DECISION.SteamIdentifiersAreAnonymisedLikeNames) ; la `POLICY` laisse au propriétaire la fusion d'un plan :

```
PROJECT planet_crafter_save_tools
	…
	PRIVATE "76561[0-9]{12}"
	PUBLIC "765611900000000[0-9]{2}"
	STATUS paused

POLICY planet_crafter_save_tools
	PROJECT @PROJECT.planet_crafter_save_tools
	PLAN_REVIEW ask
```

Puis, dans le registre :

```
awawa fmt . && awawa lint --strict . \
  && git commit -am "projects: planet_crafter_save_tools, its privacy patterns and its policy"
```

## Vérifier, lancer, mettre en pause

La preuve se lit projet en pause, avant de le lancer :

```
brigade project show planet_crafter_save_tools
brigade corpus planet_crafter_save_tools -- lint --strict .
brigade corpus planet_crafter_save_tools -- status TASK --where STATUS==todo .
brigade recipe lint setup && brigade recipe lint acceptance && brigade recipe lint heavy
```

La première rend `CORPUS docs`, les deux motifs et `STATUS paused` ; un `MODE` absent vaut `control`. La deuxième sort
en 0 : brigade lit le corpus de `master`, et il est conforme. La troisième donne ce qui peut partir, moins les tâches
d'un milestone `planned`. La quatrième se lance depuis le checkout.

```
brigade project resume planet_crafter_save_tools    # le tick suivant lance ce qui peut partir
brigade project pause planet_crafter_save_tools     # aucune vague ne démarre plus ; une vague ouverte va à son terme
```
