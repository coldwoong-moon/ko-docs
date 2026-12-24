<!-- 원문: https://git-scm.com/docs/git-credential-cache | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-credential-cache(1)

## 이름

git-credential-cache - 비밀번호를 메모리에 임시로 저장하는 헬퍼

## 개요

```text
git config credential.helper 'cache [<options>]'
```

## 설명

이 명령은 이후의 Git 프로그램이 사용할 수 있도록 자격 증명을 캐시합니다. 저장된 자격 증명은 (파일에 기록되지 않고) cache-daemon 프로세스의 메모리에 보관되며, 구성 가능한 타임아웃이 지나면 잊힙니다. 시스템이 다시 시작되는 경우처럼 cache-daemon이 죽으면 자격 증명은 더 일찍 잊힙니다. 캐시는 Unix 도메인 소켓으로 접근할 수 있으며, 파일 시스템 권한에 따라 현재 사용자로 제한됩니다.

이 명령을 직접 호출할 일은 아마 없을 것입니다. 이 명령은 Git의 다른 부분에서 자격 증명 헬퍼로 사용하도록 만들어졌습니다. [gitcredentials(7)](gitcredentials.md) 또는 아래의 [`EXAMPLES`](#EXAMPLES)를 참고하세요.

## 옵션

--timeout &lt;seconds&gt;

:   자격 증명을 캐시할 시간(초)입니다(기본값: 900).

--socket &lt;path&gt;

:   실행 중인 캐시 데몬에 연결할 때(또는 데몬이 시작되지 않았으면 새 캐시 데몬을 시작할 때) `<path>`를 사용합니다. 기본값은 `$XDG_CACHE_HOME/git/credential/socket`이지만, `~/.git-credential-cache/`가 있으면 `~/.git-credential-cache/socket`을 대신 사용합니다. 홈 디렉터리가 네트워크로 마운트된 파일 시스템에 있으면 이 값을 로컬 파일 시스템으로 바꿔야 할 수 있습니다. 반드시 절대 경로를 지정해야 합니다.

## 데몬 제어

타임아웃이 되기 전에 데몬을 일찍 종료하여 캐시된 자격 증명을 모두 잊게 하려면 `exit` 동작을 실행하면 됩니다.

```text
git credential-cache exit
```

## 예제 {#EXAMPLES}

이 헬퍼의 목적은 사용자 이름이나 비밀번호를 입력해야 하는 횟수를 줄이는 것입니다. 예를 들면 다음과 같습니다.

```text
$ git config credential.helper cache
$ git push http://example.com/repo.git
Username: <type your username>
Password: <type your password>

[work for 5 more minutes]
$ git push http://example.com/repo.git
[your credentials are used automatically]
```

credential.helper 구성 변수로 옵션을 제공할 수 있습니다(이 예에서는 캐시 시간을 1시간으로 늘립니다).

```text
$ git config credential.helper 'cache --timeout=3600'
```

## 개인 액세스 토큰

일부 원격 저장소는 개인 액세스 토큰을 받는데, 이 토큰은 무작위로 생성되어 외우기 어렵습니다. 유효 기간은 보통 몇 주 또는 몇 달입니다.

git-credential-cache는 본질적으로 개인 액세스 토큰을 영구 저장하는 데 적합하지 않습니다. 자격 증명은 캐시 타임아웃이 지나면 잊힙니다. 타임아웃을 길게 구성하더라도 데몬이 죽으면 자격 증명은 잊힙니다.

개인 액세스 토큰을 자주 다시 생성하지 않으려면 영구 저장소가 있는 자격 증명 헬퍼를 구성하세요. 또는 자격 증명을 자동으로 생성하는 OAuth 자격 증명 헬퍼를 구성하세요. [gitcredentials(7)](gitcredentials.md)의 "Available helpers" 절과 "OAuth" 절을 참고하세요.

## GIT

[git(1)](git.md) 모음의 일부입니다.
