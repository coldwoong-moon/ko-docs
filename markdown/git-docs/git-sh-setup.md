<!-- 원문: https://git-scm.com/docs/git-sh-setup | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-sh-setup(1)

## 이름

git-sh-setup - 공통 Git 셸 스크립트 설정 코드

## 개요

```text
. "$(git --exec-path)/git-sh-setup"
```

## 설명

최종 사용자가 실행하려고 할 만한 명령이 아닙니다. 절대로 아닙니다. 이 문서는 사용자용 명령 성격의 스크립트를 연구하거나 새로 작성하는 사람을 위한 것입니다.

*git sh-setup* 스크립틀릿은 다른 셸 스크립트에서 (.을 사용하여) 소싱하여, 일반적인 Git 디렉터리를 가리키는 몇 가지 변수와 몇 가지 셸 도우미 함수를 설정하도록 설계되었습니다.

이를 소싱하기 전에 스크립트에서 몇 가지 변수를 설정해야 합니다. `USAGE`(그리고 있는 경우 `LONG_USAGE`)는 `usage`() 셸 함수가 표시하는 메시지를 정의하는 데 사용됩니다. 스크립트를 작업 트리의 하위 디렉터리에서 실행할 수 있다면 `SUBDIRECTORY_OK`를 설정할 수 있습니다(일부 명령은 그렇지 않습니다).

이 스크립틀릿은 `GIT_DIR`과 `GIT_OBJECT_DIRECTORY` 셸 변수를 설정하지만, 환경으로 내보내지는 **않습니다**.

## 함수

die

:   제공된 오류 메시지를 표준 오류 스트림에 출력한 후 종료합니다.

usage

:   사용법 메시지와 함께 종료(die)합니다.

set_reflog_action

:   `GIT_REFLOG_ACTION` 환경 변수가 아직 설정되지 않은 경우, 이를 주어진 문자열(보통 프로그램 이름)로 설정합니다. 스크립트가 참조를 갱신하는 `git` 명령을 실행할 때마다, 어떤 명령이 참조를 갱신했는지 기록을 남기기 위해 이 문자열의 값을 사용하여 reflog 항목이 생성됩니다.

git_editor

:   주어진 파일에 대해 사용자가 선택한 편집기(GIT_EDITOR, core.editor, VISUAL 또는 EDITOR)를 실행합니다. 단, 편집기가 지정되지 않았고 터미널이 dumb이면 오류로 종료합니다.

is_bare_repository

:   저장소가 베어 저장소(즉, 연결된 작업 트리가 없는 저장소)인지 나타내기 위해 `true` 또는 `false`를 표준 출력 스트림에 출력합니다.

cd_to_toplevel

:   작업 트리의 최상위 디렉터리로 chdir을 실행합니다.

require_work_tree

:   현재 디렉터리가 저장소의 작업 트리 안에 있는지 확인하고, 그렇지 않으면 종료합니다.

require_work_tree_exists

:   저장소와 연결된 작업 트리가 존재하는지 확인하고, 그렇지 않으면 종료합니다. 작업 트리가 없으면 수행할 수 없는 cd_to_toplevel을 호출하기 전에 자주 사용합니다.

require_clean_work_tree &lt;action&gt; [&lt;hint&gt;]

:   저장소와 연결된 작업 트리와 인덱스에 추적 중인 파일의 커밋되지 않은 변경 사항이 없는지 확인합니다. 변경 사항이 있으면 `Cannot <action>: <reason>`. `<hint>` 형식의 오류 메시지를 출력하고 종료합니다. 예:

    ```text
    require_clean_work_tree rebase "Please commit or stash them."
    ```

get_author_ident_from_commit

:   주어진 커밋에 대해 GIT_AUTHOR_NAME, GIT_AUTHOR_EMAIL, GIT_AUTHOR_DATE 변수를 설정하기 위해 eval과 함께 사용할 코드를 출력합니다.

create_virtual_base

:   첫 번째 파일을 수정하여 두 번째 파일과 공통된 줄만 남깁니다. 공통된 내용이 충분하지 않으면 첫 번째 파일은 비게 됩니다. 결과는 3-way 병합의 가상 베이스 입력으로 사용하기에 적합합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
