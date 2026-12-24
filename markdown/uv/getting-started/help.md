<!-- 원문: https://docs.astral.sh/uv/getting-started/help/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 도움 받기

## 도움말 메뉴

`--help` 플래그를 사용하면 명령의 도움말 메뉴를 볼 수 있습니다. 예를 들어 `uv`의 경우는 다음과 같습니다:

```console
$ uv --help
```

특정 명령의 도움말 메뉴를 보려면, 예를 들어 `uv init`의 경우 다음과 같이 합니다:

```console
$ uv init --help
```

`--help` 플래그를 사용하면 uv는 축약된 도움말 메뉴를 표시합니다. 더 긴 도움말 메뉴를 보려면 `uv help`를
사용하세요:

```console
$ uv help
```

특정 명령의 긴 도움말 메뉴를 보려면, 예를 들어 `uv init`의 경우 다음과 같이 합니다:

```console
$ uv help init
```

긴 도움말 메뉴를 사용할 때 uv는 출력이 한꺼번에 표시되지 않도록 `less`나 `more`를 사용하여 출력을
"페이지"로 나누려고 시도합니다. 페이저를 종료하려면 `q`를 누르세요.

## 자세한 출력 표시하기

`-v` 플래그를 사용하면 명령의 자세한 출력을 표시할 수 있습니다. 예를 들어 `uv sync`의 경우는 다음과 같습니다:

```console
$ uv sync -v
```

`-v` 플래그를 반복하면 더 자세하게 표시할 수 있습니다. 예:

```console
$ uv sync -vv
```

자세한 출력에는 uv가 특정 방식으로 동작하는 이유에 대한 추가 정보가 포함되는 경우가 많습니다.

## 버전 보기

도움을 구할 때는 사용 중인 uv 버전을 확인하는 것이 중요합니다. 문제가 최신 버전에서 이미 해결된 경우도
있습니다.

설치된 버전을 확인하려면 다음과 같이 합니다:

```console
$ uv self version
```

다음도 유효합니다:

```console
$ uv --version      # Same output as `uv self version`
$ uv -V             # Same output as `uv self version`
```

!!! note

    uv 0.7.0 이전에는 `uv self version` 대신 `uv version`을 사용했습니다.

## 문제 해결

레퍼런스 문서에는 자주 발생하는 문제에 대한 [문제 해결 가이드](../reference/troubleshooting/index.md)가
있습니다.

## GitHub에서 이슈 열기

GitHub의 [이슈 트래커](https://github.com/astral-sh/uv/issues)는 버그를 보고하고 기능을 요청하기에 좋은
곳입니다. 다른 사람이 같은 문제를 겪는 경우가 흔하므로 먼저 비슷한 이슈가 있는지 검색하세요.

## Discord에서 채팅하기

Astral은 [Discord 서버](https://discord.com/invite/astral-sh)를 운영합니다. 질문을 하고, uv에 대해 더
알아보고, 다른 커뮤니티 구성원과 교류하기에 좋은 곳입니다.
