<!-- 원문: https://git-scm.com/docs/git-verify-commit | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-verify-commit(1)

## 이름

git-verify-commit - 커밋의 GPG 서명 확인하기

## 개요

```text
git verify-commit [-v | --verbose] [--raw] <commit>…
```

## 설명

명령줄에 지정된 커밋 객체에 대해 `git commit -S`가 생성한 GPG 서명의 유효성을 검사합니다.

## 옵션

`--raw`

:   사람이 읽을 수 있는 일반적인 출력 대신, 원시 gpg 상태 출력을 표준 오류에 출력합니다.

`-v`
`--verbose`

:   유효성을 검사하기 전에 커밋 객체의 내용을 출력합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
