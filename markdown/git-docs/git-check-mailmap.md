<!-- 원문: https://git-scm.com/docs/git-check-mailmap | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-check-mailmap(1)

## 이름

git-check-mailmap - 연락처의 정식 이름과 이메일 주소 표시하기

## 개요

```text
git check-mailmap [<options>] <contact>…
```

## 설명

명령줄 또는 (`--stdin`을 사용하는 경우) 표준 입력에서 받은 각 “Name &lt;user@host&gt;”, “&lt;user@host&gt;” 또는 “user@host”에 대해 그 사람의 정식 이름과 이메일 주소를 조회합니다(아래의 "작성자 매핑하기" 참고). 찾으면 출력하고, 그렇지 않으면 입력을 그대로 출력합니다.

## 옵션

`--stdin`

:   명령줄에 제공된 연락처를 모두 처리한 후 표준 입력에서 연락처를 한 줄에 하나씩 읽습니다.

`--mailmap-file=<file>`

:   구성된 mailmap 파일에 더해 지정된 mailmap 파일을 읽습니다. 이 파일의 항목은 기본 mailmap 파일이나 구성된 mailmap 파일의 항목보다 우선합니다.

`--mailmap-blob=<blob>`

:   `--mailmap-file`과 같지만, 값을 저장소에 있는 블롭에 대한 참조로 간주합니다. `--mailmap-file`과 `--mailmap-blob`을 모두 지정하면 `--mailmap-file`의 항목이 우선합니다.

## 출력

각 연락처에 대해 줄바꿈으로 끝나는 한 줄이 출력됩니다. 이름이 제공되었거나 *mailmap*에 알려져 있으면 “Name &lt;user@host&gt;”가 출력되고, 그렇지 않으면 “&lt;user@host&gt;”만 출력됩니다.

## 구성

사용자 정의 `.mailmap` 대상 파일 또는 객체를 지정하는 방법은 [git-config(1)](git-config.md)의 `mailmap.file`과 `mailmap.blob`을 참고하세요.

## 작성자 매핑하기

[gitmailmap(5)](gitmailmap.md)을 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
