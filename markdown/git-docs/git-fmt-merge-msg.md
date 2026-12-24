<!-- 원문: https://git-scm.com/docs/git-fmt-merge-msg | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-fmt-merge-msg(1)

## 이름

git-fmt-merge-msg - 병합 커밋 메시지 생성하기

## 개요

```text
git fmt-merge-msg [-m <message>] [--into-name <branch>] [--log[=<n>] | --no-log]
git fmt-merge-msg [-m <message>] [--log[=<n>] | --no-log] -F <file>
```

## 설명

표준 입력으로 병합된 객체의 목록을 받아 병합 커밋에 사용할 적절한 커밋 메시지를 생성합니다. 이 메시지는 보통 *git merge*의 `<merge-message>` 인수로 전달됩니다.

이 명령은 주로 *git merge*를 자동으로 호출하는 스크립트가 내부적으로 사용하기 위한 것입니다.

## 옵션

`--log[=<n>]`

:   브랜치 이름에 더해, 병합되는 실제 커밋의 한 줄 설명으로 로그 메시지를 채웁니다. 각 병합 부모에서 최대 &lt;n&gt;개의 커밋이 사용됩니다(&lt;n&gt;을 생략하면 20개). 이는 `merge.log` 구성 변수를 재정의합니다.

`--no-log`

:   병합되는 실제 커밋의 한 줄 설명을 나열하지 않습니다.

`--summary`
`--no-summary`

:   --log와 --no-log의 동의어입니다. 사용 중단되었으며 향후 제거될 예정입니다.

-m &lt;message&gt;
--message &lt;message&gt;

:   로그 메시지의 첫 줄에 브랜치 이름 대신 &lt;message&gt;를 사용합니다. `--log`와 함께 사용하기 위한 것입니다.

--into-name &lt;branch&gt;

:   병합이 이루어지는 실제 브랜치의 이름 대신 `<branch>` 브랜치로 병합하는 것처럼 병합 메시지를 준비합니다.

-F &lt;file&gt;
--file &lt;file&gt;

:   표준 입력 대신 &lt;file&gt;에서 병합된 객체의 목록을 가져옵니다.

## 구성

`merge.branchdesc`

:   브랜치 이름에 더해, 그 브랜치와 연결된 브랜치 설명 텍스트로 로그 메시지를 채웁니다. 기본값은 false입니다.

`merge.log`

:   브랜치 이름에 더해, 병합되는 실제 커밋의 한 줄 설명을 최대 지정한 수만큼 로그 메시지에 채웁니다. 기본값은 false이고, true는 20의 동의어입니다.

`merge.suppressDest`

:   통합 브랜치의 이름과 일치하는 glob을 이 다중 값 구성 변수에 추가하면, 이 통합 브랜치로의 병합에 대해 계산되는 기본 병합 메시지의 제목에서 "into `<branch-name>`"이 생략됩니다.

    빈 값을 가진 요소를 사용하면 이전 구성 항목에서 누적된 glob 목록을 지울 수 있습니다. `merge.suppressDest` 변수가 정의되어 있지 않으면 하위 호환성을 위해 기본값 `master`가 사용됩니다.

merge.summary

:   `merge.log`의 동의어입니다. 사용 중단되었으며 향후 제거될 예정입니다.

## 예제

```text
$ git fetch origin master
$ git fmt-merge-msg --log <$GIT_DIR/FETCH_HEAD
```

"origin" 원격 저장소의 "master" 브랜치 병합을 설명하는 로그 메시지를 출력합니다.

## 함께 보기

[git-merge(1)](git-merge.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
