<!-- 원문: https://git-scm.com/docs/git-mergetool--lib | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-mergetool--lib(1)

## 이름

git-mergetool--lib - 공통 Git 병합 도구 셸 스크립틀릿

## 개요

```text
TOOL_MODE=(diff|merge) . "$(git --exec-path)/git-mergetool--lib"
```

## 설명

최종 사용자가 실행하려고 할 만한 명령이 아닙니다. 절대로 아닙니다. 이 문서는 사용자용 명령 성격의 스크립트를 연구하거나 새로 작성하는 사람을 위한 것입니다.

*git-mergetool--lib* 스크립틀릿은 Git 병합 도구를 다루는 함수를 설정하기 위해 다른 셸 스크립트에서 (.을 사용하여) source로 불러오도록 설계되었습니다.

*git-mergetool--lib*를 불러오기 전에 스크립트에서 `TOOL_MODE`를 설정하여 아래에 나열된 함수의 동작 모드를 정의해야 합니다. 유효한 값은 *diff*와 *merge*입니다.

## 함수

get_merge_tool

:   병합 도구를 반환합니다. 추측한 병합 도구를 반환한 경우 반환 코드는 1이고, 그렇지 않으면 0입니다. 적절한 guitool을 검색하도록 *$GIT_MERGETOOL_GUI*를 *true*로 설정할 수 있습니다.

get_merge_tool_cmd

:   병합 도구의 사용자 지정 명령을 반환합니다.

get_merge_tool_path

:   병합 도구의 사용자 지정 경로를 반환합니다.

initialize_merge_tool

:   병합 도구별 함수를 사용하거나 재정의할 수 있도록 현재 범위로 가져옵니다.

run_merge_tool

:   도구 이름과 병합 기준의 존재 여부를 나타내는 true/false 플래그를 받아 병합 도구를 실행합니다. 병합 도구에서 사용할 수 있도록 *$MERGED*, *$LOCAL*, *$REMOTE*, *$BASE*를 정의해야 합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
