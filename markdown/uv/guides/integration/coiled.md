<!-- 원문: https://docs.astral.sh/uv/guides/integration/coiled/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# Coiled와 함께 uv 사용하기

[Coiled](https://coiled.io?utm_source=uv-docs)는 클라우드 하드웨어(AWS, GCP, Azure)에서 코드를 쉽게 실행할 수
있게 해 주는, 사용자 경험(UX)에 중점을 둔 서버리스 클라우드 컴퓨팅 플랫폼입니다.

이 가이드에서는 의존성 관리에는 uv를, 클라우드 배포에는 Coiled를 사용하여 클라우드에서 Python 스크립트를 실행하는
방법을 보여 줍니다.

## uv로 스크립트 의존성 관리하기

!!! note

    이 가이드 전체에서 이 구체적인 예제를 사용하지만, uv와 Coiled에는 어떤 Python 스크립트든 사용할 수 있습니다.

다음 스크립트를 예제로 사용하겠습니다:

```python title="process.py" hl_lines="1-8"
# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "pandas",
#   "pyarrow",
#   "s3fs",
# ]
# ///

import pandas as pd

df = pd.read_parquet(
    "s3://coiled-data/uber/part.0.parquet",
    storage_options={"anon": True},
)
print(df.head())
```

이 스크립트는 [`pandas`](https://pandas.pydata.org/docs/)를 사용하여 S3의 공개 버킷에 호스팅된 Parquet 파일을
불러온 다음 처음 몇 행을 출력합니다.
[인라인 스크립트 메타데이터](https://peps.python.org/pep-0723/)를 사용하여 의존성을 열거합니다.

예를 들어 다음과 같이 이 스크립트를 로컬에서 실행하면:

```bash
$ uv run process.py
```

uv가 자동으로 가상 환경을 만들고 의존성을 설치합니다.

uv에서 인라인 스크립트 메타데이터를 사용하는 방법은
[스크립트 가이드](../scripts.md#declaring-script-dependencies)를 참조하세요.

## Coiled로 클라우드에서 스크립트 실행하기

인라인 스크립트 메타데이터를 사용하면 스크립트가 완전히 자체 완결적이 됩니다. 즉, 실행에 필요한 정보가 스크립트에
포함됩니다. 따라서 클라우드의 머신 같은 다른 머신에서 실행하기가 더 쉬워집니다.

로컬 워크스테이션에서 사용할 수 있는 것 이상의 리소스가 필요한 사용 사례는 많습니다. 예:

- 클라우드에 호스팅된 대량의 데이터 처리
- GPU 같은 가속 하드웨어나 메모리가 더 많은 큰 머신이 필요한 경우
- 수백, 수천 개의 서로 다른 입력으로 같은 스크립트를 병렬로 실행

Coiled를 사용하면 클라우드 하드웨어에서 코드를 간단하게 실행할 수 있습니다.

먼저 [`coiled login`](https://docs.coiled.io/user_guide/api.html?utm_source=uv-docs#coiled-login)으로 Coiled에
인증하세요:

```bash
$ uvx coiled login
```

아직 Coiled 계정이 없다면 계정을 만들라는 메시지가 표시됩니다. Coiled는 무료로 시작할 수 있습니다.

AWS의 가상 머신에서 스크립트를 실행하도록 Coiled에 지시하려면 맨 위에 주석 두 개를 추가하세요:

```python title="process.py" hl_lines="1-2"
# COILED container ghcr.io/astral-sh/uv:debian-slim
# COILED region us-east-2

# /// script
# requires-python = ">=3.12"
# dependencies = [
#   "pandas",
#   "pyarrow",
#   "s3fs",
# ]
# ///

import pandas as pd

df = pd.read_parquet(
    "s3://coiled-data/uber/part.0.parquet",
    storage_options={"anon": True},
)
print(df.head())
```

!!! tip

    Coiled는 AWS, GCP, Azure를 지원하지만 이 예제에서는 AWS를 사용한다고 가정합니다(위의 `region` 옵션 참조). Coiled를
    처음 사용한다면 AWS에서 실행되는 무료 계정을 자동으로 사용할 수 있습니다. AWS에서 실행하지 않는다면 사용 중인
    클라우드 제공업체에 유효한 `region`을 사용하거나 위의 `region` 줄을 제거하세요.

이 주석은 스크립트를 실행할 때 (uv를 사용할 수 있도록) 공식 [uv Docker 이미지](docker.md)를
사용하고, 데이터 송신을 피하기 위해 (이 예제 데이터 파일이 있는) AWS의 `us-east-2` 리전에서 실행하도록 Coiled에
알려 줍니다.

Coiled가 실행할 배치 작업을 제출하려면
[`coiled batch run`](https://docs.coiled.io/user_guide/api.html?utm_source=uv-docs#coiled-batch-run)을 사용하여
클라우드에서 `uv run` 명령을 실행하세요:

```bash hl_lines="1"
$ uvx coiled batch run \
    uv run process.py
```

앞에서 로컬로 실행했던 것과 같은 프로세스가 이제 AWS의 원격 클라우드 VM에서 실행됩니다.

배치 작업의 진행 상황은 [cloud.coiled.io](https://cloud.coiled.io)의 UI에서, 또는 터미널에서
`coiled batch status`, `coiled batch wait`, `coiled batch logs` 명령으로 모니터링할 수 있습니다.

![Coiled UI](https://docs.coiled.io/_images/uv-coiled.png)

인스턴스 유형(기본값은 메모리 16 GiB의 4코어 가상 머신), 디스크 크기, 스팟 인스턴스 사용 여부 등 추가로 지정할 수
있는 구성이 더 있습니다. 자세한 내용은
[Coiled Batch 문서](https://docs.coiled.io/user_guide/batch.html?utm_source=uv-docs)를 참조하세요.

Coiled와, Coiled가 다른 사용 사례에 어떻게 도움이 되는지에 대한 자세한 내용은
[Coiled 문서](https://docs.coiled.io?utm_source=uv-docs)를 참조하세요.
