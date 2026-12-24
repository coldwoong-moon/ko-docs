<!-- 원문: https://git-scm.com/docs/git-version | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-version(1)

## 이름

git-version - Git의 버전 정보 표시하기

## 개요

```text
git version [--build-options]
```

## 설명

옵션을 지정하지 않으면 *git*의 버전이 표준 출력에 출력됩니다.

`git --version`은 내부적으로 `git version`으로 변환되므로 둘은 동일합니다.

## 옵션

`--build-options`

:   진단 목적으로 git이 빌드된 방식에 대한 추가 정보를 포함합니다.

    SHA-1과 SHA-256 알고리즘을 구현하는 데 사용된 라이브러리는 `SHA-1: <option>`과 `SHA-256: <option>` 형식으로 표시됩니다. SHA-1 옵션 `SHA1_APPLE`, `SHA1_OPENSSL`, `SHA1_BLK`는 충돌 감지 알고리즘을 사용하지 않으므로 알려진 SHA-1 충돌 공격에 취약할 수 있습니다. 충돌 감지가 없는 더 빠른 SHA-1 구현을 암호화 이외의 목적으로만 사용하는 경우, 알고리즘은 `non-collision-detecting-SHA-1: <option>` 형식으로 표시됩니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
