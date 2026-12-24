<!-- 원문: https://git-scm.com/docs/git-reflog | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-reflog(1)

## 이름

git-reflog - reflog 정보 관리하기

## 개요

```text
git reflog [show] [<log-options>] [<ref>]
git reflog list
git reflog exists <ref>
git reflog write <ref> <old-oid> <new-oid> <message>
git reflog delete [--rewrite] [--updateref]
	[--dry-run | -n] [--verbose] <ref>@{<specifier>}…
git reflog drop [--all [--single-worktree] | <refs>…]
git reflog expire [--expire=<time>] [--expire-unreachable=<time>]
	[--rewrite] [--updateref] [--stale-fix]
	[--dry-run | -n] [--verbose] [--all [--single-worktree] | <refs>…]
```

## 설명

이 명령은 reflog에 기록된 정보를 관리합니다.

참조 로그, 즉 "reflog"는 로컬 저장소에서 브랜치 끝과 다른 참조가 업데이트된 시점을 기록합니다. reflog는 다양한 Git 명령에서 참조의 이전 값을 지정하는 데 유용합니다. 예를 들어 `HEAD@{2}`는 "두 번 이동하기 전에 HEAD가 있던 곳"을, `master@{one.week.ago}`는 "이 로컬 저장소에서 일주일 전에 master가 가리키던 곳"을 의미합니다. 자세한 내용은 [gitrevisions(7)](gitrevisions.md)를 참고하세요.

이 명령은 다양한 하위 명령을 받으며, 하위 명령에 따라 옵션이 다릅니다.

"show" 하위 명령(하위 명령이 없을 때의 기본값이기도 합니다)은 명령줄에 제공한 참조(기본값은 `HEAD`)의 로그를 보여줍니다. reflog는 최근의 모든 동작을 포함하며, 추가로 `HEAD` reflog는 브랜치 전환을 기록합니다. `git reflog show`는 `git log -g --abbrev-commit --pretty=oneline`의 별칭입니다. 자세한 내용은 [git-log(1)](git-log.md)를 참고하세요.

"list" 하위 명령은 해당하는 reflog가 있는 모든 참조를 나열합니다.

"exists" 하위 명령은 참조에 reflog가 있는지 확인합니다. reflog가 존재하면 종료 상태 0으로, 존재하지 않으면 0이 아닌 상태로 종료합니다.

"write" 하위 명령은 주어진 참조의 reflog에 단일 항목을 씁니다. 이 새 항목은 reflog에 덧붙으므로 가장 최근 항목이 됩니다. 참조 이름은 정규화된 전체 이름이어야 합니다. 이전 객체 ID와 새 객체 ID는 모두 축약하지 않아야 하며, 존재하는 객체를 가리켜야 합니다. reflog 메시지는 정규화됩니다.

"delete" 하위 명령은 reflog에서 단일 항목을 삭제하지만, reflog 자체는 삭제하지 않습니다. 인수는 *정확한* 항목이어야 합니다(예: "`git reflog delete master@{2}`"). 이 하위 명령도 일반적으로 최종 사용자가 직접 사용하지 않습니다.

"drop" 하위 명령은 지정한 참조의 reflog를 완전히 제거합니다. 이는 reflog 항목은 삭제할 수 있지만 reflog 자체는 삭제할 수 없는 "expire"와 "delete"와는 다릅니다.

"expire" 하위 명령은 오래된 reflog 항목을 정리합니다. `expire` 시간보다 오래된 항목, 또는 `expire-unreachable` 시간보다 오래되었고 현재 끝에서 도달할 수 없는 항목이 reflog에서 제거됩니다. 이는 일반적으로 최종 사용자가 직접 사용하지 않습니다. 대신 [git-gc(1)](git-gc.md)를 참고하세요.

## 옵션

### `show` 옵션

`git reflog show`는 `git log`가 받는 모든 옵션을 받습니다.

### `delete` 옵션

`git reflog delete`는 `--updateref`, `--rewrite`, `-n`, `--dry-run`, `--verbose` 옵션을 받으며, 그 의미는 `expire`와 함께 사용할 때와 같습니다.

### `drop` 옵션

`--all`

:   모든 워크트리에서 모든 참조의 reflog를 제거합니다.

`--single-worktree`

:   기본적으로 `--all`을 지정하면 모든 작업 트리의 reflog가 제거됩니다. 이 옵션은 현재 작업 트리의 reflog만 처리하도록 제한합니다.

### `expire` 옵션

`--all`

:   모든 참조의 reflog를 처리합니다.

`--single-worktree`

:   기본적으로 `--all`을 지정하면 모든 작업 트리의 reflog가 처리됩니다. 이 옵션은 현재 작업 트리의 reflog만 처리하도록 제한합니다.

`--expire=<time>`

:   지정한 시간보다 오래된 항목을 정리합니다. 이 옵션을 지정하지 않으면 만료 시간은 구성 설정 `gc.reflogExpire`에서 가져오며, 이 설정의 기본값은 90일입니다. `--expire=all`은 나이와 관계없이 항목을 정리합니다. `--expire=never`는 도달 가능한 항목의 정리를 끕니다(단, `--expire-unreachable` 참고).

`--expire-unreachable=<time>`

:   브랜치의 현재 끝에서 도달할 수 없는 항목 중 `<time>`보다 오래된 항목을 정리합니다. 이 옵션을 지정하지 않으면 만료 시간은 구성 설정 `gc.reflogExpireUnreachable`에서 가져오며, 이 설정의 기본값은 30일입니다. `--expire-unreachable=all`은 나이와 관계없이 도달할 수 없는 항목을 정리합니다. `--expire-unreachable=never`는 도달할 수 없는 항목의 조기 정리를 끕니다(단, `--expire` 참고).

`--updateref`

:   이전의 최상위 항목이 정리되었다면 참조를 최상위 reflog 항목(즉 &lt;ref&gt;@{0})의 값으로 업데이트합니다. (심볼릭 참조에서는 이 옵션이 무시됩니다.)

`--rewrite`

:   reflog 항목의 바로 앞 항목이 정리되면, 그 항목의 "이전(old)" SHA-1을, 이제 앞에 오게 된 항목의 "새(new)" SHA-1 필드와 같아지도록 조정합니다.

`--stale-fix`

:   "손상된 커밋"을 가리키는 모든 reflog 항목을 정리합니다. 손상된 커밋은 어떤 참조 끝에서도 도달할 수 없고, 누락된 커밋, 트리 또는 블롭 객체를 직접 또는 간접적으로 참조하는 커밋입니다.

    이 계산에는 도달 가능한 모든 객체를 순회하는 작업이 포함되므로 *git prune*과 비용이 같습니다. 이는 주로 reflog가 참조하는 객체를 보호하지 않던 이전 버전의 Git으로 가비지 컬렉션을 하여 발생한 손상을 고치기 위한 것입니다.

`-n`
`--dry-run`

:   실제로 항목을 정리하지 않고, 정리될 항목만 보여줍니다.

`--verbose`

:   추가 정보를 화면에 출력합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
