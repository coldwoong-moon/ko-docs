<!-- 원문: https://git-scm.com/docs/git-prune | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-prune(1)

## 이름

git-prune - 객체 데이터베이스에서 도달할 수 없는 모든 객체 정리

## 개요

```text
git prune [-n] [-v] [--progress] [--expire <time>] [--] [<head>…]
```

## 설명

!!! note "Note"

    대부분의 경우 사용자는 *git prune*을 호출하는 *git gc*를 실행해야 합니다. 아래의 ["참고"](#NOTES) 절을 확인하세요.

이 명령은 `refs/`에 있는 모든 참조와 선택적으로 명령줄에 지정한 추가 객체 집합을 사용하여 *git fsck --unreachable*을 실행하고, 이러한 헤드 객체 중 어느 것에서도 도달할 수 없는 팩되지 않은 모든 객체를 객체 데이터베이스에서 정리합니다. 또한 *git prune-packed*를 실행하여 팩에도 있는 팩되지 않은 객체를 정리합니다. .git/shallow에서 어떤 참조로도 도달할 수 없는 항목도 제거합니다.

도달할 수 없지만 팩된 객체는 남는다는 점에 유의하세요. 이를 원하지 않는다면 [git-repack(1)](git-repack.md)을 참고하세요.

## 옵션

`-n`
`--dry-run`

:   아무것도 제거하지 않고, 제거할 대상만 보고합니다.

`-v`
`--verbose`

:   제거된 모든 객체를 보고합니다.

`--progress`

:   진행 상황을 표시합니다.

--expire &lt;time&gt;

:   &lt;time&gt;보다 오래된 느슨한 객체만 만료시킵니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

`<head>…`

:   참조에서 도달 가능한 객체에 더해, 나열한 &lt;head&gt;에서 도달 가능한 객체도 유지합니다.

## 예제

자신의 저장소나 `.git/objects/info/alternates`를 통해 자신의 저장소에서 객체를 빌려 쓰는 다른 저장소에서 사용하지 않는 객체를 정리하려면 다음과 같이 합니다.

```text
$ git prune $(cd ../another && git rev-parse --all)
```

## 참고 {#NOTES}

대부분의 경우 사용자는 *git prune*을 직접 호출할 필요가 없으며, 대신 정리와 함께 다른 많은 관리 작업을 처리하는 *git gc*를 호출해야 합니다.

어떤 객체가 정리 대상으로 고려되는지에 대한 설명은 *git fsck*의 --unreachable 옵션을 참고하세요.

## 함께 보기

[git-fsck(1)](git-fsck.md), [git-gc(1)](git-gc.md), [git-reflog(1)](git-reflog.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
