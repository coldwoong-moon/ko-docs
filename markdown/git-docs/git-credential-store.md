<!-- 원문: https://git-scm.com/docs/git-credential-store | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-credential-store(1)

## 이름

git-credential-store - 자격 증명을 디스크에 저장하는 헬퍼

## 개요

```text
git config credential.helper 'store [<options>]'
```

## 설명

!!! note "Note"

    이 헬퍼를 사용하면 비밀번호가 암호화되지 않은 상태로 디스크에 저장되며, 파일 시스템 권한으로만 보호됩니다. 이러한 보안상의 절충을 받아들일 수 없다면 [git-credential-cache(1)](git-credential-cache.md)를 사용하거나, 운영 체제가 제공하는 보안 저장소와 통합되는 헬퍼를 찾아보세요.

이 명령은 이후의 Git 프로그램이 사용할 수 있도록 자격 증명을 디스크에 무기한 저장합니다.

이 명령을 직접 호출할 일은 아마 없을 것입니다. 이 명령은 git의 다른 부분에서 자격 증명 헬퍼로 사용하도록 만들어졌습니다. [gitcredentials(7)](gitcredentials.md) 또는 아래의 [`EXAMPLES`](#EXAMPLES)를 참고하세요.

## 옵션

`--file=<path>`

:   자격 증명을 조회하고 저장하는 데 `<path>`를 사용합니다. 이 파일에는 시스템의 다른 사용자가 읽지 못하도록 파일 시스템 권한이 설정되지만, 암호화되거나 다른 방식으로 보호되지는 않습니다. 지정하지 않으면 `~/.git-credentials`와 `$XDG_CONFIG_HOME/git/credentials`에서 자격 증명을 검색하며, 자격 증명은 `~/.git-credentials`가 있으면 그 파일에, 그 파일 없이 `$XDG_CONFIG_HOME/git/credentials`만 있으면 이 파일에 기록합니다. [FILES](#FILES)도 참고하세요.

## 파일 {#FILES}

`--file`로 명시적으로 설정하지 않으면 git-credential-store가 자격 증명을 검색하는 파일은 두 개이며, 우선순위 순서는 다음과 같습니다.

~/.git-credentials

:   사용자별 자격 증명 파일입니다.

`$XDG_CONFIG_HOME/git/credentials`

:   두 번째 사용자별 자격 증명 파일입니다. *$XDG_CONFIG_HOME*이 설정되지 않았거나 비어 있으면 `$HOME/.config/git/credentials`를 사용합니다. `~/.git-credentials`에도 일치하는 자격 증명이 있으면 이 파일에 저장된 자격 증명은 사용되지 않습니다. 이 파일을 지원하지 않는 이전 버전의 Git을 가끔 사용한다면 이 파일을 만들지 않는 것이 좋습니다.

자격 증명을 조회할 때는 위에 나온 순서대로 파일을 읽으며, 처음 발견한 일치하는 자격 증명이 목록의 뒤쪽 파일에서 발견한 자격 증명보다 우선합니다.

자격 증명은 기본적으로 목록에서 존재하는 첫 번째 파일에 저장됩니다. 이 파일들이 모두 없으면 `~/.git-credentials`를 만들어 기록합니다.

자격 증명을 지울 때는 일치하는 자격 증명을 모든 파일에서 지웁니다.

## 예제 {#EXAMPLES}

이 헬퍼의 목적은 사용자 이름이나 비밀번호를 입력해야 하는 횟수를 줄이는 것입니다. 예를 들면 다음과 같습니다.

```text
$ git config credential.helper store
$ git push http://example.com/repo.git
Username: <type your username>
Password: <type your password>

[several days later]
$ git push http://example.com/repo.git
[your credentials are used automatically]
```

## 저장 형식

`.git-credentials` 파일은 일반 텍스트로 저장됩니다. 각 자격 증명은 다음과 같은 URL 형태로 한 줄씩 저장됩니다.

```text
https://user:pass@example.com
```

이 파일에는 다른 종류의 줄(예: 빈 줄이나 주석 줄)이 허용되지 않습니다. 일부는 조용히 무시될 수도 있지만 마찬가지입니다. 편집기로 이 파일을 보거나 편집하지 마세요.

특정 URL 컨텍스트에 인증이 필요하면 credential-store는 그 컨텍스트를 자격 증명 파일의 각 항목과 비교할 패턴으로 간주합니다. 프로토콜, 호스트 이름, 사용자 이름(이미 있는 경우)이 일치하면 비밀번호를 Git에 반환합니다. 자세한 내용은 [gitcredentials(7)](gitcredentials.md)의 구성 설명을 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
