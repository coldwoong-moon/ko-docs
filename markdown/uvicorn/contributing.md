<!-- 원문: https://uvicorn.dev/contributing/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 기여하기

Uvicorn 기여에 관심을 가져 주셔서 감사합니다.

협업자만 풀 리퀘스트를 열 수 있습니다.
버그를 발견했거나 원하는 기능이 있다면 대신 [토론](https://github.com/Kludex/uvicorn/discussions)을 시작하세요.

프로젝트에 기여하는 방법은 다양합니다.

- Uvicorn을 사용해 보고 발견한 버그를 [토론](https://github.com/Kludex/uvicorn/discussions)에 보고하기
- [토론](https://github.com/Kludex/uvicorn/discussions)에서 다른 사용자 돕기
- 문서에서 부족한 부분 알려 주기

## 버그, 이슈, 기능 요청 보고하기

Uvicorn이 지원해야 할 것을 발견하셨나요?
예상하지 못한 동작을 마주치셨나요?
필요한 기능이 빠져 있나요?

기여는 일반적으로 사전 토론에서 시작해야 합니다.
[커뮤니티 채팅](https://discord.com/invite/SWU73HffbV)이나 [GitHub 토론 탭](https://github.com/Kludex/uvicorn/discussions)에서 사람들에게 연락할 수 있습니다.

토론 탭에서 새 주제를 만들 때, 버그일 가능성이 있는 것은 "Potential Issue" 토론으로, 기능 요청은 "Ideas" 토론으로 올릴 수 있습니다. 그런 다음 그 토론을 "Issue"로 격상해야 하는지 판단할 수 있습니다.

최대한 자세히 설명하고, 버그 보고라면 다음과 같은 정보를 가능한 한 많이 제공하세요.

- OS 플랫폼
- Python 버전
- 설치된 의존성과 버전(`python -m pip freeze`)
- 코드 조각
- 오류 트레이스백

예제는 항상 문제를 보여 주는 *가장 단순한 경우*로 줄이도록 노력해야 합니다.

잠재적인 문제의 범위를 좁히는 데 도움이 될 수 있는 몇 가지 팁입니다.

- `Multiprocess` 같은 특정 슈퍼바이저에서, 또는 둘 이상의 슈퍼바이저에서 문제가 발생하나요?
- 문제가 asgi에서 발생하나요, wsgi에서 발생하나요, 아니면 둘 다에서 발생하나요?
- Uvicorn을 Gunicorn이나 다른 것과 함께 실행하나요, 아니면 단독으로 실행하나요?

## 개발

*이 절과 아래의 절들은 Uvicorn 협업자를 대상으로 합니다.*

저장소를 복제합니다.

```shell
$ git clone https://github.com/Kludex/uvicorn
```

이제 다음 명령으로 프로젝트와 의존성을 설치할 수 있습니다.

```shell
$ cd uvicorn
$ scripts/install
```

## 테스트와 린트

테스트, 린트, 문서 빌드 작업 흐름을 자동화하기 위해 자체 셸 스크립트를 사용합니다.

테스트를 실행하려면 다음 명령을 사용합니다.

```shell
$ scripts/test
```

추가 인수는 모두 `pytest`에 전달됩니다. 자세한 내용은 [pytest 문서](https://docs.pytest.org/en/latest/how-to/usage.html)를 참고하세요.

예를 들어 테스트 스크립트 하나만 실행하려면 다음과 같이 합니다.

```shell
$ scripts/test tests/test_cli.py
```

코드 자동 서식을 실행하려면 다음과 같이 합니다.

```shell
$ scripts/lint
```

마지막으로, 코드 검사만 따로 실행하려면(`scripts/test`의 일부로도 실행됩니다) 다음을 실행합니다.

```shell
$ scripts/check
```

## 문서 작성

문서 페이지는 `docs/` 폴더 아래에 있습니다.

문서 사이트를 로컬에서 실행하려면(변경 사항을 미리 볼 때 유용합니다) 다음 명령을 사용합니다.

```shell
$ scripts/docs serve
```

## 빌드 / CI 실패 해결하기

풀 리퀘스트를 제출하면 테스트 스위트가 자동으로 실행되고 결과가 GitHub에 표시됩니다.
테스트 스위트가 실패하면 "Details" 링크를 눌러 들어가 테스트 스위트가 실패한 이유를 파악해 보세요.

<p align="center" style="margin: 0 0 10px">
  <img src="https://raw.githubusercontent.com/Kludex/uvicorn/main/docs/img/gh-actions-fail.png" alt='Failing PR commit status'>
</p>

테스트 스위트가 실패하는 일반적인 경우는 다음과 같습니다.

### Check 작업 실패

<p align="center" style="margin: 0 0 10px">
  <img src="https://raw.githubusercontent.com/Kludex/uvicorn/main/docs/img/gh-actions-fail-check.png" alt='Failing GitHub action lint job'>
</p>

이 작업이 실패하면 코드 서식 문제나 타입 어노테이션 문제가 있다는 뜻입니다.
작업 출력을 보고 실패한 이유를 알아내거나, 셸에서 다음을 실행할 수 있습니다.

```shell
$ scripts/check
```

`$ scripts/lint`를 실행해 코드 자동 서식을 시도하고, 그 작업이 성공하면 변경 사항을 커밋하는 것이 좋을 수 있습니다.

### Docs 작업 실패

이 작업이 실패하면 문서 빌드에 실패했다는 뜻입니다. 잘못된 마크다운이나 `mkdocs.yml`의 구성 누락 등 여러 이유로 발생할 수 있습니다.

### Python 3.X 작업 실패

이 작업이 실패하면 단위 테스트가 실패했거나 단위 테스트가 모든 코드 경로를 다루지 않는다는 뜻입니다.

테스트가 실패하면 커버리지 보고서 아래에 다음 메시지가 표시됩니다.

`=== 1 failed, 354 passed, 1 skipped, 1 xfailed in 37.08s ===`

테스트는 성공했지만 커버리지가 100%에 미치지 못하면 커버리지 보고서 아래에 다음 메시지가 표시됩니다.

`Coverage failure: total of 98 is less than fail-under=100`

## 릴리스

*이 절은 Uvicorn 메인테이너를 대상으로 합니다.*

버전은 Git 태그에서 가져오므로 릴리스에 풀 리퀘스트가 필요하지 않습니다. `main`에서 다음을 포함하는 [새 릴리스](https://github.com/Kludex/uvicorn/releases/new)를 만듭니다.

- `0.13.3` 같은 태그 버전.
- 릴리스 제목 `Version 0.13.3`
- [0.54.0](https://github.com/Kludex/uvicorn/releases/tag/0.54.0) 형태의 **릴리스 노트가 담긴 설명**:
    - `main`을 최신 릴리스의 태그와 [비교](https://github.com/Kludex/uvicorn/compare/)하고, 사용자가 관심을 가질 모든 변경 사항을 다룹니다.
        - 릴리스 노트에 **반드시** 들어가야 하는 것: 추가, 변경, 사용 중단, 제거된 기능과 버그 수정.
        - 릴리스 노트에 들어가면 **안 되는** 것: 문서, 테스트, 도구의 변경 사항.
    - 이 릴리스가 무엇에 관한 것이고 사용자가 언제 그 변화를 알아차리게 되는지에 대한 짧은 문단으로 시작하고, 이어서 새 버전으로 고정한 설치 명령을 적습니다.
    - 변경 사항을 그 결과를 나타내는 제목 아래로 묶고, 가장 중요한 주제를 먼저 둡니다.
    - 각 항목은 사용자가 볼 수 있는 결과를 굵은 글씨로 써서 시작하고, 해당 풀 리퀘스트를 링크하고, 이제 무엇이 다르게 동작하는지 설명합니다.
    - 이전 태그와 새 태그를 비교하는 `Full changelog` 링크로 끝냅니다.

릴리스가 만들어지면 자동으로 PyPI에 업로드됩니다.

릴리스 노트는 [GitHub 릴리스](https://github.com/Kludex/uvicorn/releases)에만 있습니다.
`CHANGELOG.md`는 0.54.0까지의 기록을 위해 보관되며 더 이상 갱신되지 않습니다.
