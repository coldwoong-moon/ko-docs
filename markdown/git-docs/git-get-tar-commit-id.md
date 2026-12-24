<!-- 원문: https://git-scm.com/docs/git-get-tar-commit-id | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-get-tar-commit-id(1)

## 이름

git-get-tar-commit-id - git-archive로 생성한 아카이브에서 커밋 ID 추출하기

## 개요

```text
git get-tar-commit-id
```

## 설명

*git archive*로 생성한 tar 아카이브를 표준 입력에서 읽어 그 안에 저장된 커밋 ID를 추출합니다. 입력의 처음 1024바이트만 읽으므로 실행 시간은 tar 아카이브의 크기에 크게 영향을 받지 않습니다.

커밋 ID를 찾지 못하면 *git get-tar-commit-id*는 조용히 반환 코드 1로 종료합니다. 이는 아카이브가 *git archive*로 생성되지 않았거나, *git archive*의 첫 번째 매개변수가 커밋 ID나 태그가 아니라 트리 ID였던 경우 발생할 수 있습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
