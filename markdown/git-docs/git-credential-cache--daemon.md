<!-- 원문: https://git-scm.com/docs/git-credential-cache--daemon | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-credential-cache--daemon(1)

## 이름

git-credential-cache--daemon - 사용자 자격 증명을 메모리에 임시로 저장하기

## 개요

```text
git credential-cache--daemon [--debug] <socket-path>
```

## 설명

!!! note "Note"

    이 명령을 직접 호출할 일은 아마 없을 것입니다. [git-credential-cache(1)](git-credential-cache.md)를 사용하면 자동으로 시작됩니다.

이 명령은 `<socket-path>`로 지정한 Unix 도메인 소켓에서 `git-credential-cache` 클라이언트의 연결을 기다립니다. 클라이언트는 자격 증명을 저장하고 가져올 수 있습니다. 각 자격 증명은 클라이언트가 지정한 타임아웃 동안 유지되며, 보관 중인 자격 증명이 더 이상 없으면 데몬은 종료됩니다.

`--debug` 옵션을 지정하면 데몬은 표준 오류 스트림을 닫지 않으며, 클라이언트의 연결을 기다리기 시작한 후에도 추가 진단 정보를 그곳에 출력할 수 있습니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
