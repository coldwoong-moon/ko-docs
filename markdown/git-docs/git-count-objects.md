<!-- 원문: https://git-scm.com/docs/git-count-objects | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-count-objects(1)

## 이름

git-count-objects - 팩으로 묶이지 않은 객체의 수와 디스크 사용량 세기

## 개요

```text
git count-objects [-v] [-H | --human-readable]
```

## 설명

팩으로 묶이지 않은 객체 파일의 수와 이들이 차지하는 디스크 공간을 세어, 언제 다시 팩으로 묶는 것이 좋은지 판단하도록 도와줍니다.

## 옵션

`-v`
`--verbose`

:   더 자세한 보고서를 제공합니다.

    count: 느슨한 객체(loose object)의 수

    size: 느슨한 객체가 차지하는 디스크 공간. 단위는 KiB(-H를 지정하지 않은 경우)

    in-pack: 팩에 들어 있는 객체의 수

    packs: 팩 파일의 수

    size-pack: 팩이 차지하는 디스크 공간. 단위는 KiB(-H를 지정하지 않은 경우)

    prune-packable: 팩에도 들어 있는 느슨한 객체의 수. 이런 객체는 `git prune-packed`로 정리할 수 있습니다.

    garbage: 객체 데이터베이스에서 유효한 느슨한 객체도 유효한 팩도 아닌 파일의 수

    size-garbage: garbage 파일이 차지하는 디스크 공간. 단위는 KiB(-H를 지정하지 않은 경우)

    alternate: 대체 객체 데이터베이스의 절대 경로. 여러 번 나올 수 있으며 경로마다 한 줄씩 표시됩니다. 경로에 출력할 수 없는 문자가 들어 있으면 큰따옴표로 감싸고 C 방식의 백슬래시 이스케이프 시퀀스를 포함할 수 있다는 점에 유의하세요.

`-H`
`--human-readable`

:   크기를 사람이 읽기 쉬운 형식으로 출력합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
