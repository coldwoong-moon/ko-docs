<!-- 원문: https://git-scm.com/docs/git-verify-pack | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-verify-pack(1)

## 이름

git-verify-pack - 팩으로 묶인 Git 아카이브 파일의 유효성 검사하기

## 개요

```text
git verify-pack [-v | --verbose] [-s | --stat-only] [--] <pack>.idx…
```

## 설명

명령줄에 지정된 팩 Git 아카이브의 각 idx 파일을 읽고, idx 파일과 해당하는 팩 파일을 검증합니다.

## 옵션

`-v`
`--verbose`

:   팩을 검증한 후, 팩에 포함된 객체의 목록과 델타 체인 길이의 히스토그램을 표시합니다.

`-s`
`--stat-only`

:   팩 내용을 검증하지 않고 델타 체인 길이의 히스토그램만 표시합니다. `--verbose`를 함께 사용하면 객체 목록도 표시됩니다.

`--`

:   이후의 인수를 옵션으로 해석하지 않습니다.

## 출력 형식

`-v` 옵션을 지정할 때 사용되는 형식은 다음과 같습니다.

```text
object-name type size size-in-packfile offset-in-packfile
```

위는 팩에서 델타화되지 않은 객체의 형식이고,

```text
object-name type size size-in-packfile offset-in-packfile depth base-object-name
```

위는 델타화된 객체의 형식입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
