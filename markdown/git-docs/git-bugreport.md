<!-- 원문: https://git-scm.com/docs/git-bugreport | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-bugreport(1)

## 이름

git-bugreport - 사용자가 버그 보고서를 제출할 수 있도록 정보 수집하기

## 개요

```text
git bugreport [(-o | --output-directory) <path>]
                [(-s | --suffix) <format> | --no-suffix]
                [--diagnose[=<mode>]]
```

## 설명

사용자의 컴퓨터, Git 클라이언트, 저장소 상태에 관한 정보와 함께, 사용자가 관찰한 동작에 관한 정보를 요청하는 양식을 수집하여 하나의 텍스트 파일에 저장합니다. 사용자는 관찰한 버그를 보고하기 위해 이 파일을 예를 들어 Git 메일링 리스트에 공유할 수 있습니다.

사용자에게 다음 정보를 요청합니다.

- 재현 단계
- 예상한 동작
- 실제 동작

다음 정보는 자동으로 수집됩니다.

- *git version --build-options*
- uname의 sysname, release, version, machine 문자열
- 컴파일러별 정보 문자열
- 활성화된 훅의 목록
- $SHELL

`--diagnose` 옵션을 사용하면 추가 정보를 별도의 zip 아카이브로 수집할 수 있으며, 이를 bugreport 문서와 함께 첨부하여 읽는 사람에게 추가 맥락을 제공할 수 있습니다.

이 도구는 일반적인 Git 설정 과정을 통해 호출되므로, 예를 들어 관련 구성 파일을 읽을 수 없는 경우처럼 실행하지 못할 수도 있습니다. 이런 상황에서는 직접 도움을 요청할 때 위에 나열된 종류의 정보를 수동으로 수집하는 것이 도움이 될 수 있습니다.

## 옵션

-o &lt;path&gt;
--output-directory &lt;path&gt;

:   생성된 버그 보고서 파일을 현재 디렉터리 대신 `<path>`에 둡니다.

-s &lt;format&gt;
--suffix &lt;format&gt;
`--no-suffix`

:   bugreport 이름에 사용할 다른 접미사를 지정하여 *git-bugreport-&lt;formatted-suffix&gt;*라는 이름의 파일을 만듭니다. 이는 strftime(3) 형식 문자열의 형태여야 하며, 현재 현지 시간이 사용됩니다. `--no-suffix`는 접미사를 비활성화하며, 파일 이름은 중복을 구별하는 수단 없이 그냥 `git-bugreport`가 됩니다.

`--no-diagnose`
`--diagnose[=<mode>]`

:   사용자의 컴퓨터, Git 클라이언트, 저장소 상태에 관한 보충 정보를 담은 zip 아카이브를 만듭니다. 아카이브는 버그 보고서와 같은 출력 디렉터리에 기록되며 이름은 *git-diagnostics-&lt;formatted-suffix&gt;*입니다.

    `mode`를 지정하지 않으면 진단 아카이브에는 `git diagnose`가 보고하는 기본 통계 집합이 포함됩니다. 선택적 `mode` 값을 지정하여 아카이브에 포함되는 정보를 변경할 수 있습니다. `mode`의 유효한 값 목록과 사용법에 대한 자세한 내용은 [git-diagnose(1)](git-diagnose.md)를 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
