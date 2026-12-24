<!-- 원문: https://git-scm.com/docs/git-write-tree | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-write-tree(1)

## 이름

git-write-tree - 현재 인덱스에서 트리 객체 생성하기

## 개요

```text
git write-tree [--missing-ok] [--prefix=<prefix>/]
```

## 설명

현재 인덱스를 사용하여 트리 객체를 생성합니다. 새 트리 객체의 이름은 표준 출력에 출력됩니다.

인덱스는 완전히 병합된 상태여야 합니다.

개념적으로 `git write-tree`는 현재 인덱스 내용을 트리 파일 집합으로 sync()합니다. 이것이 지금 디렉터리에 실제로 있는 내용과 일치하게 하려면, `git write-tree`를 실행하기 전에 `git update-index` 단계를 수행했어야 합니다.

## 옵션

`--missing-ok`

:   보통 `git write-tree`는 디렉터리가 참조하는 객체가 객체 데이터베이스에 존재하는지 확인합니다. 이 옵션은 이 검사를 비활성화합니다.

`--prefix=<prefix>/`

:   하위 디렉터리 `<prefix>`를 나타내는 트리 객체를 기록합니다. 지정된 하위 디렉터리에 있는 하위 프로젝트의 트리 객체를 기록하는 데 사용할 수 있습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
