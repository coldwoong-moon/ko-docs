<!-- 원문: https://git-scm.com/docs/git-update-server-info | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-update-server-info(1)

## 이름

git-update-server-info - 단순 서버를 돕기 위한 보조 정보 파일 갱신하기

## 개요

```text
git update-server-info [-f | --force]
```

## 설명

즉석에서 팩을 생성하지 않는 단순(dumb) 서버에는, 클라이언트가 서버에 어떤 참조와 팩이 있는지 알아낼 수 있도록 $GIT_DIR/info와 $GIT_OBJECT_DIRECTORY/info 디렉터리에 몇 가지 보조 정보 파일이 있어야 합니다. 이 명령은 이러한 보조 파일을 생성합니다.

## 옵션

`-f`
`--force`

:   정보 파일을 처음부터 새로 갱신합니다.

## 출력

현재 이 명령은 다음 파일을 갱신합니다. 각 파일의 용도에 대한 설명은 [gitrepository-layout(5)](gitrepository-layout.md)를 참고하세요.

- objects/info/packs
- info/refs

## GIT

[git(1)](git.md) 모음의 일부입니다.
