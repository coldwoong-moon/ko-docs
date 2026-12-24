<!-- 원문: https://git-scm.com/docs/git-diagnose | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-diagnose(1)

## 이름

git-diagnose - 진단 정보의 zip 아카이브 생성하기

## 개요

```text
git diagnose [(-o | --output-directory) <path>] [(-s | --suffix) <format>]
               [--mode=<mode>]
```

## 설명

사용자의 컴퓨터, Git 클라이언트, 저장소 상태에 관한 자세한 정보를 수집하여 zip 아카이브로 묶습니다. 생성된 아카이브는 예를 들어 문제를 디버깅하는 데 도움이 되도록 Git 메일링 리스트에 공유하거나, 독자적인 디버깅을 위한 참고 자료로 사용할 수 있습니다.

기본적으로 아카이브에는 다음 정보가 담깁니다.

- *git version --build-options*
- 저장소 루트의 경로
- 파일 시스템의 사용 가능한 디스크 공간
- 대체 객체 저장소에 있는 것을 포함한 각 팩 파일의 이름과 크기
- 느슨한 객체의 총수와 `.git/objects` 하위 디렉터리별로 나눈 수

`--mode` 옵션으로 다른 진단 모드를 선택하여 추가 정보를 수집할 수 있습니다.

이 도구는 저장소 내용의 크기와 데이터 형태를 보고하는 데 더 중점을 두고 훨씬 더 자세한 정보를 수집한다는 점에서 [git-bugreport(1)](git-bugreport.md)와 다릅니다.

## 옵션

-o &lt;path&gt;
--output-directory &lt;path&gt;

:   결과 진단 아카이브를 현재 디렉터리 대신 `<path>`에 둡니다.

-s &lt;format&gt;
--suffix &lt;format&gt;

:   진단 아카이브 이름에 사용할 다른 접미사를 지정하여 *git-diagnostics-&lt;formatted-suffix&gt;*라는 이름의 파일을 만듭니다. strftime(3) 형식 문자열이어야 하며, 현재 로컬 시간을 사용합니다.

`--mode=(stats|all)`

:   수집할 진단의 종류를 지정합니다. *git diagnose*의 기본 동작은 `--mode=stats`와 같습니다.

    `--mode=all` 옵션은 `--mode=stats`에 포함된 모든 것과 함께 `.git`, `.git/hooks`, `.git/info`, `.git/logs`, `.git/objects/info` 디렉터리의 사본을 수집합니다. 이 추가 정보는 진단한 저장소의 전체 내용을 재구성하는 데 사용할 수 있으므로 민감할 수 있습니다. `--mode=all`로 생성한 아카이브를 공유할 때는 주의해야 합니다.

## GIT

[git(1)](git.md) 모음의 일부입니다.
