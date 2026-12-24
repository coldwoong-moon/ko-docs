<!-- 원문: https://git-scm.com/docs/git-stripspace | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-stripspace(1)

## 이름

git-stripspace - 불필요한 공백 제거하기

## 개요

```text
git stripspace [-s | --strip-comments]
git stripspace [-c | --comment-lines]
```

## 설명

커밋 메시지, 노트, 태그, 브랜치 설명과 같은 텍스트를 표준 입력에서 읽어 Git이 사용하는 방식으로 정리합니다.

인수가 없으면 다음을 수행합니다.

- 모든 줄에서 후행 공백을 제거합니다.
- 연속된 여러 빈 줄을 하나의 빈 줄로 합칩니다.
- 입력의 시작과 끝에서 빈 줄을 제거합니다.
- 필요한 경우 마지막 줄에 누락된 *\\n*을 추가합니다.

입력이 공백 문자로만 이루어진 경우에는 아무것도 출력하지 않습니다.

**참고**: 이 명령은 메타데이터를 정리하기 위한 것입니다. 저장소에 있는 패치나 파일의 공백을 교정하려면 [git-apply(1)](git-apply.md)의 `--whitespace=fix` 모드를 사용하는 것이 좋습니다.

## 옵션

`-s`
`--strip-comments`

:   주석 문자(`core.commentChar`, 기본값 #)로 시작하는 모든 줄을 건너뛰고 제거합니다.

`-c`
`--comment-lines`

:   각 줄 앞에 주석 문자와 공백 하나를 붙입니다. 줄은 자동으로 줄바꿈으로 종료됩니다. 빈 줄에는 주석 문자만 붙입니다.

## 예제

*$*가 줄의 끝을 나타내는 다음과 같은 지저분한 입력이 있을 때

```text
|A brief introduction   $
|   $
|$
|A new paragraph$
|# with a commented-out line    $
|explaining lots of stuff.$
|$
|# An old paragraph, also commented-out. $
|      $
|The end.$
|  $
```

인수 없이 *git stripspace*를 사용하면 다음을 얻습니다.

```text
|A brief introduction$
|$
|A new paragraph$
|# with a commented-out line$
|explaining lots of stuff.$
|$
|# An old paragraph, also commented-out.$
|$
|The end.$
```

*git stripspace --strip-comments*를 사용하면 다음을 얻습니다.

```text
|A brief introduction$
|$
|A new paragraph$
|explaining lots of stuff.$
|$
|The end.$
```

## GIT

[git(1)](git.md) 모음의 일부입니다.
