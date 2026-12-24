<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/install.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 설치

간단히 말해, [지원되는 시스템](#supported-systems) 중 하나를 사용한다면 다음을 실행합니다:

```python
pip install --upgrade pip
pip install "psycopg[binary]"
```

그러면 [시작할 준비](usage.md#module-usage)가 끝납니다. 다른 설치 방법은 계속 읽어 보세요.

참고

재미있는 사실: `psycopg3` 패키지는 없고 `psycopg`만 있습니다!

## 지원되는 시스템

이 문서에서 설명하는 Psycopg 버전이 *공식적으로 지원하고 테스트하는* 대상은 다음과 같습니다.

- Python: 버전 3.10부터 3.15까지

  - Python 3.8과 3.9는 Psycopg 3.3 이전 버전에서 지원됩니다
  - Python 3.7은 Psycopg 3.2 이전 버전에서 지원됩니다
  - Python 3.6은 Psycopg 3.1 이전 버전에서 지원됩니다
- PyPy: 버전 3.10부터 3.12까지

  - PyPy 3.9는 Psycopg 3.3 이전 버전에서 지원됩니다
  - **참고:** 현재는 순수 Python 설치만 지원됩니다.
- PostgreSQL: 버전 10부터 19까지

  - **참고:** PostgreSQL의 [현재 지원되는 릴리스](https://www.postgresql.org/support/versioning/)는 CI에서 활발히 테스트합니다. 지원이 끝난 릴리스는 가능한 범위에서만 지원합니다.
- OS: Linux, macOS, Windows
- Pip: 20.3 이상

지원되는 시스템을 검증하는 테스트는 [Github 워크플로](https://github.com/psycopg/psycopg/actions)에서 실행됩니다. 거기서 테스트하지 않는 것은 공식적으로 지원되지 않습니다. 예를 들면 다음과 같습니다.

- Conda 같은 비공식 Python 배포판
- PostgreSQL의 대체 구현
- BSD나 Solaris 같은 다른 플랫폼

지원되지 않는 시스템을 사용하더라도 동작할 수는 있지만(예를 들어 데이터베이스가 PostgreSQL과 같은 와이어 프로토콜을 사용할 수 있으므로) 올바른 동작이나 순조로운 사용을 보장할 수는 없습니다.

## 무엇을 설치해야 하나요?

Psycopg 3을 설치하는 방법은 몇 가지가 있습니다. 다음은 그 차이를 간단히 요약한 것입니다. 자세한 내용은 링크를 따라가세요.

| 설치 방법 | 명령 | 설명 | 성능 | 로컬 libpq가 필요한가? | 빌드 도구가 필요한가? |
| --- | --- | --- | --- | --- | --- |
| [바이너리 설치](#binary-installation) (대부분의 사용자에게 권장) | `pip install psycopg[binary]` | 클라이언트 라이브러리와 함께 패키징된, 미리 컴파일된 C 확장입니다. | 🐇 빠름 | ❌ 아니요 | ❌ 아니요 |
| [로컬 설치](#local-installation) | `pip install psycopg[c]` | C 확장을 소스에서 빌드합니다. 빌드 도구와 클라이언트 라이브러리가 필요합니다. | 🐇 빠름 | ✅ 예 | ✅ 예 |
| [순수 Python 설치](#pure-python-installation) | `pip install psycopg` | 순수 Python 구현만 설치합니다. 클라이언트 라이브러리가 필요합니다. | 🐢 느림 | ✅ 예 | ❌ 아니요 |

## 바이너리 설치

Psycopg 3으로 개발을 시작하는 가장 빠른 방법은 다음을 실행해 바이너리 패키지를 설치하는 것입니다:

```python
pip install "psycopg[binary]"
```

이렇게 하면 필요한 라이브러리가 모두 들어 있는 독립적인 패키지가 설치됩니다. Psycopg 2를 사용하다 왔다면 `psycopg2-binary` 패키지를 설치하는 것에 해당합니다.

더 보기

Psycopg 3이 문제없이 설치되었나요? 좋습니다! 이제 [기본 모듈 사용법](usage.md#module-usage)으로 넘어가 어떻게 동작하는지 알아볼 수 있습니다.

위 방법으로 되지 않아 Psycopg 3을 다른 방법으로 설치해야 한다면 계속 읽으세요.

패키지 사이의 차이에 대한 자세한 내용은 [pq 모듈 구현](../api/pq.md#pq-impl)을 참고하세요.

플랫폼이 지원되지 않거나 패키징된 libpq가 적합하지 않다면 [로컬 설치](#local-installation)나 [순수 Python 설치](#pure-python-installation)를 진행해야 합니다.

참고

바이너리 패키지는 가능한 범위에서 제작됩니다. 지원되는 플랫폼은 패키지를 빌드하는 데 사용할 수 있는 CI 러너에 따라 달라집니다. 이는 다음을 뜻합니다.

- 새 Python 버전용 바이너리 패키지는 빌드에 사용하는 러너가 그 버전을 지원한 뒤에 제공됩니다. 플랫폼이 지원되는지는 [psycopg-binary PyPI 파일](https://pypi.org/project/psycopg-binary/#files)에서 확인할 수 있습니다.
- 바이너리 패키지에 포함된 libpq 버전은 러너에서 사용할 수 있는 버전에 따라 달라집니다. [`psycopg.pq.version()`](../api/pq.md#psycopg.pq.version "psycopg.pq.version") 함수와 [`__build_version__`](../api/pq.md#psycopg.pq.__build_version__ "psycopg.pq.__build_version__") 상수를 사용해 어떤 기능을 쓸 수 있는지 알아낼 수 있습니다.

경고

- Psycopg 3.1.20부터 macOS 14.0 이전 버전용 ARM64 macOS 바이너리 패키지(즉 Apple M1 컴퓨터용)는 더 이상 제공되지 않습니다. OS를 14.0 이상으로 업그레이드하거나 [로컬](#local-installation) 설치 또는 [Python](#pure-python-installation) 설치를 사용하세요.
- 바이너리 설치는 PyPy에서 지원되지 않습니다.

## 로컬 설치

‘로컬 설치’를 하면 성능이 좋고 유지 관리하기 쉬운 라이브러리를 얻습니다. 라이브러리에는 속도를 높이는 C 패키지가 포함되고 시스템 라이브러리(`libpq`, `libssl` 등)에 링크되므로, 시스템에서 라이브러리를 업그레이드하면 Psycopg 3이 사용하는 라이브러리도 함께 업그레이드됩니다. 프로덕션 사이트에 Psycopg를 설치할 때 권장하는 방법입니다.

로컬 설치를 수행하려면 몇 가지 전제 조건이 필요합니다.

- C 컴파일러
- Python 개발 헤더(예: `python3-dev` 패키지)
- PostgreSQL 클라이언트 개발 헤더(예: `libpq-dev` 패키지)
- `PATH`에서 사용할 수 있는 **pg_config** 프로그램

확장 빌드의 문제를 직접 **해결할 수 있어야 합니다**. 예를 들어 컴파일러의 오류 메시지를 읽을 수 있어야 합니다. 그렇지 않다면 이 방법을 시도하지 말고 대신 [바이너리 설치](#binary-installation)를 사용하세요.

빌드 전제 조건이 갖추어졌다면 다음을 실행할 수 있습니다:

```python
pip install "psycopg[c]"
```

그러면 C 패키지가 빌드되고 시스템 라이브러리에 링크됩니다. Psycopg 2를 사용하다 왔다면 빌드 요구 사항과 런타임의 시스템 의존성 모두에서 `psycopg2` 패키지를 설치하는 것에 해당합니다.

경고

로컬 설치는 PyPy에서 지원되지 않습니다.

## 순수 Python 설치

단순히 다음을 설치하고:

```python
pip install psycopg
```

`[c]`나 `[binary]` extra를 지정하지 않으면 순수 Python 구현을 얻습니다. 디버깅과 해킹에 특히 편리합니다.

경고

순수 Python 설치는 [바이너리 설치](#binary-installation)나 [로컬 설치](#local-installation)보다 훨씬 느립니다. 로컬 개발이나 작은 작업에는 충분하겠지만, 프로덕션 부하에는 속도를 높이는 확장 중 하나도 함께 설치하는 것이 좋습니다.

순수 Python 설치를 사용하려면 클라이언트에 PostgreSQL 클라이언트 라이브러리 `libpq`가 설치되어 있어야 합니다([`ctypes`](../../python/library/ctypes.md#module-ctypes "(in Python v3.15)")를 통해 동적으로 임포트됩니다). 예를 들어 Debian 시스템에서는 아마 다음이 필요할 것입니다:

```python
sudo apt install libpq5
```

이 요구 사항을 충족할 수 없다면 자체 `libpq` 사본을 패키징한 [바이너리 설치](#binary-installation)를 사용하세요.

참고

`libpq`는 PostgreSQL 명령줄 클라이언트인 **psql**이 데이터베이스에 연결할 때도 사용하는 클라이언트 라이브러리입니다. 대부분의 시스템에서 **psql**을 설치하면 의존성으로 `libpq`도 설치됩니다.

## 커넥션 풀 설치하기

[Psycopg 커넥션 풀](../advanced/pool.md#connection-pools)은 릴리스 주기를 다르게 가져갈 수 있도록 `psycopg` 패키지와 별도의 패키지로 배포됩니다.

풀을 사용하려면 `pip install "psycopg[pool]"`로 `pool` extra를 설치하거나, [`psycopg_pool`](../api/pool.md#module-psycopg_pool "psycopg_pool") 패키지를 따로 설치해야 합니다. 따로 설치하면 설치할 릴리스를 더 정확하게 지정할 수 있습니다.

## 의존성 처리하기

프로젝트의 의존성을 지정해야 한다면(예를 들어 `requirements.txt` 파일, `setup.py`, `pyproject.toml` 의존성 등) 다음 중 하나를 지정하는 것이 좋습니다.

- 프로젝트가 라이브러리라면 `psycopg`에 대한 의존성을 추가하세요. 그러면 라이브러리가 올바른 인터페이스를 갖춘 `psycopg` 패키지를 확보하면서도, 특정 구현을 고를 여지를 라이브러리의 최종 사용자에게 남깁니다.
- 프로젝트가 최종 애플리케이션(예: 서버에서 실행되는 서비스)이라면, 전제 조건이 충족되는지(예: 필요한 라이브러리와 도구가 호스트 컴퓨터에 설치되어 있는지) 확인한 뒤 `psycopg[c]` 같은 특정 구현을 요구할 수 있습니다.

두 경우 모두 [요구 사항 지정자](https://pip.pypa.io/en/stable/reference/requirement-specifiers/)를 사용해 사용할 Psycopg 버전을 지정할 수 있습니다.

특정 구현이 반드시 사용되게 하려면 [`PSYCOPG_IMPL`](../api/pq.md#envvar-PSYCOPG_IMPL) 환경 변수를 지정할 수 있습니다. 지정한 구현을 사용할 수 없으면 라이브러리 임포트가 실패합니다. [pq 모듈 구현](../api/pq.md#pq-impl)을 참고하세요.
