<!-- 원문: https://git-scm.com/docs/git-sh-i18n | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-sh-i18n(1)

## 이름

git-sh-i18n - 셸 스크립트용 Git i18n 설정 코드

## 개요

```text
. "$(git --exec-path)/git-sh-i18n"
```

## 설명

최종 사용자가 실행하려고 할 만한 명령이 아닙니다. 절대로 아닙니다. 이 문서는 사용자용 명령 성격의 스크립트를 연구하거나 새로 작성하는 사람을 위한 것입니다.

'git sh-i18n 스크립틀릿은 셸 스크립트로 구현된 Git의 사용자용 프로그램에서 (.을 사용하여) 소싱하도록 설계되었습니다. `gettext.sh` 스크립트를 통해 접근할 수 있는 GNU `gettext` 및 `eval_gettext` 함수의 래퍼를 제공하고, GNU gettext가 없는 시스템에서는 그대로 통과시키는 폴백을 제공합니다.

## 함수

gettext

:   현재는 `printf`(`1`)의 래퍼로 구현된, 그대로 통과시키는 더미 함수입니다. 이후 버전에서 실제 gettext 구현으로 대체될 예정입니다.

eval_gettext

:   현재는 `printf`(`1`)의 래퍼로 구현된, 그대로 통과시키는 더미 함수이며, 변수는 [git-sh-i18n--envsubst(1)](git-sh-i18n--envsubst.md) 도우미가 확장합니다. 이후 버전에서 실제 gettext 구현으로 대체될 예정입니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
