<!-- 원문: https://git-scm.com/docs/git-sh-i18n--envsubst | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-sh-i18n--envsubst(1)

## 이름

git-sh-i18n--envsubst - i18n 폴백용 Git 자체 envsubst(1)

## 개요

```text
eval_gettext () {
        printf "%s" "$1" | (
                export PATH $(git sh-i18n--envsubst --variables "$1");
                git sh-i18n--envsubst "$1"
        )
}
```

## 설명

이 명령은 최종 사용자가 실행할 만한 명령이 아닙니다. 절대로 아닙니다. 이 문서는 저수준 스크립트를 연구하거나 새로 작성하는 사람을 위한 것입니다.

*git sh-i18n--envsubst*는 GNU gettext 패키지와 함께 제공되는 GNU `envsubst`(`1`) 프로그램의 기능을 줄인 Git용 복사본입니다. [git-sh-i18n(1)](git-sh-i18n.md)이 `eval_gettext` 함수에 전달된 변수를 보간하기 위해 내부적으로 사용합니다.

인터페이스에 대해, 또는 이 프로그램이 다음 버전의 Git에서 예고 없이 사라지지 않을 것이라는 점에 대해 어떠한 약속도 하지 않습니다. 사용하지 마세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
