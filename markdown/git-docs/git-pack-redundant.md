<!-- 원문: https://git-scm.com/docs/git-pack-redundant | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-pack-redundant(1)

## 이름

git-pack-redundant - 중복된 팩 파일 찾기

## 개요

```text
git pack-redundant [--verbose] [--alt-odb] (--all | <pack-filename>…)
```

## 경고

`git pack-redundant`는 사용 중단되었으며 향후 Git 버전에서 제거될 예정입니다. 개별 중복 객체가 아니라 완전히 중복된 팩만 제거할 수 있으므로, 저장소 크기를 줄이는 데는 일반적으로 유용한 도구가 아닙니다. 그 목적으로는 `git gc`를 사용하는 편이 낫습니다. 이 명령은 객체를 새 팩에 넣으면서 중복을 제거합니다.

이 릴리스에서는 `--i-still-use-this` 플래그 없이 `pack-redundant`를 실행하면 실패합니다. `pack-redundant`가 더 적합한 사용 사례가 있다고 생각하여 제거에 반대한다면 Git 메일링 리스트 [git@vger.kernel.org](mailto:git@vger.kernel.org)로 연락하세요. 메일링 리스트에 대한 자세한 내용은 <https://git-scm.com/community>에서 확인할 수 있습니다.

## 설명

이 프로그램은 저장소에서 어떤 팩이 중복되는지 계산합니다. 저장소의 루트에 있는 경우 출력을 `xargs rm`으로 파이프하기에 적합합니다.

*git pack-redundant*는 표준 입력으로 객체 목록을 받습니다. 어떤 팩이 필요한지 확인할 때 주어진 객체는 모두 무시합니다. 따라서 도달할 수 없는 객체를 포함하는 팩을 제거하려 할 때 다음 명령이 유용합니다.

git fsck --full --unreachable | cut -d ' ' -f3 | \\ git pack-redundant --all | xargs rm

## 옵션

`--all`

:   모든 팩을 처리합니다. 명령줄에 지정한 파일 이름은 모두 무시합니다.

`--alt-odb`

:   대체 객체 데이터베이스(odb) 디렉터리의 팩에 있는 객체가 로컬 팩에도 있을 것을 요구하지 않습니다.

`--verbose`

:   표준 오류에 통계를 출력합니다. 성능이 약간 저하됩니다.

## 함께 보기

[git-pack-objects(1)](git-pack-objects.md) [git-repack(1)](git-repack.md) [git-prune-packed(1)](git-prune-packed.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
