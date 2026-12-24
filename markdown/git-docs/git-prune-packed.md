<!-- 원문: https://git-scm.com/docs/git-prune-packed | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-prune-packed(1)

## 이름

git-prune-packed - 이미 팩 파일에 있는 여분의 객체 제거

## 개요

```text
git prune-packed [-n | --dry-run] [-q | --quiet]
```

## 설명

이 프로그램은 `$GIT_OBJECT_DIRECTORY`를 검색하여 현재 팩 파일과 독립 객체 디렉터리 양쪽에 모두 존재하는 모든 객체를 찾습니다.

이러한 여분의 객체는 모두 제거됩니다.

팩은 개별적으로 압축되고 델타 압축이 적용된 객체들의 모음으로, 연관된 인덱스 파일과 함께 하나의 파일에 저장됩니다.

팩은 미러 시스템, 백업 엔진, 디스크 저장소 등의 부하를 줄이는 데 사용됩니다.

## 옵션

`-n`
`--dry-run`

:   실제로 객체를 제거하지 않고, 제거되었을 객체만 표시합니다.

`-q`
`--quiet`

:   진행 상황 표시기를 숨깁니다.

## 함께 보기

[git-pack-objects(1)](git-pack-objects.md) [git-repack(1)](git-repack.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
