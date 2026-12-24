<!-- 원문: https://git-scm.com/docs/git-upload-pack | Git 레퍼런스 2.98.0 | 라이선스: GPL-2.0 | 번역 상태: 완료 -->

# git-upload-pack(1)

## 이름

git-upload-pack - 팩으로 묶은 객체를 git-fetch-pack으로 돌려보내기

## 개요

```text
git-upload-pack [--[no-]strict] [--timeout=<n>] [--stateless-rpc]
                  [--advertise-refs] <directory>
```

## 설명

*git fetch-pack*이 호출하며, 상대편에 없는 객체가 무엇인지 알아내어 팩으로 묶은 후 보냅니다.

이 명령은 보통 최종 사용자가 직접 호출하지 않습니다. 프로토콜의 UI는 *git fetch-pack* 쪽에 있으며, 이 프로그램 쌍은 원격 저장소에서 갱신 사항을 풀하는 데 사용하기 위한 것입니다. 푸시 작업은 *git send-pack*을 참고하세요.

## 옵션

`--strict`
`--no-strict`

:   &lt;directory&gt;가 Git 디렉터리가 아니면 &lt;directory&gt;/.git/을 시도하지 않습니다.

`--timeout=<n>`

:   &lt;n&gt;초 동안 활동이 없으면 전송을 중단합니다.

`--stateless-rpc`

:   표준 입력과 표준 출력으로 읽기-쓰기 주기를 한 번만 수행합니다. 이는 프로그램이 요청을 읽고, 응답을 쓰고, 종료해야 하는 HTTP POST 요청 처리 모델에 적합합니다.

`--http-backend-info-refs`

:   [git-http-backend(1)](git-http-backend.md)이 `$GIT_URL/info/refs`?service=git-upload-pack 요청을 처리하는 데 사용합니다. [gitprotocol-http(5)](gitprotocol-http.md)의 "Smart Clients"와 [gitprotocol-v2(5)](gitprotocol-v2.md) 문서의 "HTTP Transport"를 참고하세요. [git-receive-pack(1)](git-receive-pack.md)도 이를 이해합니다.

`<directory>`

:   동기화할 저장소입니다.

## 환경

`GIT_PROTOCOL`

:   와이어 프로토콜의 핸드셰이크에 사용되는 내부 변수입니다. 서버 관리자는 일부 전송 방식에서 이 변수를 전달할 수 있도록 구성해야 할 수 있습니다. [git(1)](git.md)의 논의를 참고하세요.

`GIT_NO_LAZY_FETCH`

:   부분 저장소(즉, 그 자체가 `--filter`로 클론된 저장소)에서 클론하거나 페치할 때, 서버 측 `upload-pack`은 요청을 완료하기 위해 자신의 업스트림에서 추가 객체를 페치해야 할 수 있습니다. 기본적으로 `upload-pack`은 이러한 지연 페치의 수행을 거부합니다. `git fetch`가 원본 저장소의 구성과 훅에 지정된 임의의 명령을 실행할 수 있기 때문입니다(그리고 `upload-pack`은 신뢰할 수 없는 `.git` 디렉터리에서도 안전하게 실행되도록 노력합니다).

    이는 `upload-pack`이 내부적으로 `GIT_NO_LAZY_FETCH` 변수를 `1`로 설정하도록 하여 구현됩니다. 이를 재정의하려면(부분 클론에서 페치하고 있고 이를 확실히 신뢰하기 때문에) `GIT_NO_LAZY_FETCH`를 명시적으로 `0`으로 설정할 수 있습니다. 환경 변수이므로, 같은 컴퓨터에 있는 프로미서 원격 저장소에서 지연 페치하기 위해 실행되는 모든 `upload-pack`을 포함하여 자식 프로세스에도 상속됩니다.

    환경에서 `GIT_NO_LAZY_FETCH`를 `0`으로 설정하는 대신, 서버 운영자는 `uploadpack.lazyFetchTrusted` 구성 변수에 신뢰하는 저장소를 나열하여 저장소별로 지연 페치를 허용할 수 있습니다. [git-config(1)](git-config.md)를 참고하세요.

## 보안

대부분의 Git 명령은 신뢰할 수 없는 `.git` 디렉터리에서 실행해서는 안 됩니다([git(1)](git.md)의 `SECURITY` 절 참고). `upload-pack`은 제공하는 저장소의 위험한 구성 옵션이나 훅을 피하려고 노력하므로, 신뢰할 수 없는 디렉터리를 클론하고 그 결과로 생긴 클론에서 명령을 실행하는 것은 안전합니다.

안전 수준을 더 높이려면 `upload-pack`을 다른 사용자로 실행할 수도 있습니다. 세부 사항은 플랫폼에 따라 다르지만, 많은 시스템에서 다음을 실행할 수 있습니다.

```text
git clone --no-local --upload-pack='sudo -u nobody git-upload-pack' ...
```

## 함께 보기

[gitnamespaces(7)](gitnamespaces.md)

## GIT

[git(1)](git.md) 모음의 일부입니다.
