<!-- 원문: https://pandas.pydata.org/docs/getting_started/install.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 설치

pandas 개발 팀은 다음 방법으로 pandas를 공식 배포합니다.

- [conda-forge](https://anaconda.org/conda-forge/pandas)에서 conda 패키지 관리자로 설치할 수 있습니다.
- [PyPI](https://pypi.org/project/pandas/)에서 pip로 설치할 수 있습니다.
- [Github](https://github.com/pandas-dev/pandas)에서 소스로 설치할 수 있습니다.

참고

위에 나열한 곳 외의 다른 곳에서도 pandas를 설치할 수 있지만, 그것들은 pandas 개발 팀이 관리하지 **않습니다**.

## Python 버전 지원

[Python 지원 정책](https://pandas.pydata.org/docs/development/policies.html#policies-python-support "(pandasref에서)")을 참고하세요.

## pandas 설치하기

### Conda로 설치하기

[Conda](https://conda.io/en/latest/) 패키지 관리자를 사용하는 경우 `conda-forge` 채널에서 pandas를 설치할 수 있습니다.

```shell
conda install -c conda-forge pandas
```

시스템에 Conda 패키지 관리자를 설치하려면 [Miniforge 배포판](https://github.com/conda-forge/miniforge?tab=readme-ov-file#install)을 권장합니다.

또한 가상 환경에서 pandas를 설치하고 실행하는 것을 권장합니다.

```shell
conda create -c conda-forge -n name_of_my_env python pandas
conda activate name_of_my_env
```

팁

Python을 처음 사용하는 경우, Python과 pandas, 그리고 [SciPy](https://scipy.org/), [NumPy](https://numpy.org/), [Matplotlib](https://matplotlib.org/) 같은 [PyData](https://pydata.org/) 스택을 이루는 패키지를 설치하는 가장 쉬운 방법은 데이터 분석과 과학 계산을 위한 크로스 플랫폼(Linux, macOS, Windows) Python 배포판인 [Anaconda](https://docs.anaconda.com/anaconda/install/)를 사용하는 것입니다.

다만 Anaconda의 pandas는 pandas 개발 팀이 공식적으로 관리하지 **않습니다**.

### pip로 설치하기

[pip](https://pip.pypa.io/en/stable/) 패키지 관리자를 사용하는 경우 [PyPI](https://pypi.org/project/pandas/)에서 pandas를 설치할 수 있습니다.

```shell
pip install pandas
```

특정 기능을 활성화하는 선택적 의존성 묶음과 함께 pandas를 설치할 수도 있습니다. 예를 들어 Excel 파일을 읽기 위한 선택적 의존성과 함께 pandas를 설치하려면 다음과 같이 합니다.

```shell
pip install "pandas[excel]"
```

설치할 수 있는 extra의 전체 목록은 [의존성 절](#install-optional-dependencies)에 있습니다.

또한 가상 환경에서 pandas를 설치하고 실행하는 것을 권장합니다. 예를 들어 Python 표준 라이브러리의 [venv](https://docs.python.org/3/library/venv.html)를 사용할 수 있습니다.

### 소스에서 설치하기

git 소스 트리에서 빌드하는 전체 방법은 [기여 안내서](https://pandas.pydata.org/docs/development/contributing.html#contributing)를 참고하세요. pandas 개발 환경을 만들려면 [개발 환경 만들기](https://pandas.pydata.org/docs/development/contributing_environment.html#contributing-environment)도 참고하세요.

### pandas 개발 버전 설치하기

개발 버전을 설치하면 다음 일을 가장 빠르게 할 수 있습니다.

- 다음 릴리스에 포함될 새 기능(즉, 최근 main 브랜치에 병합된 풀 리퀘스트의 기능)을 사용해 봅니다.
- 겪은 버그가 마지막 릴리스 이후 고쳐졌는지 확인합니다.

개발 버전은 보통 매일 anaconda.org의 PyPI 레지스트리에 있는 scientific-python-nightly-wheels 인덱스에 업로드됩니다. 다음을 실행해 설치할 수 있습니다.

```shell
pip install --pre --extra-index-url https://pypi.anaconda.org/scientific-python-nightly-wheels/simple pandas
```

참고

개발 버전을 설치하려면 기존에 설치된 pandas를 제거해야 할 수도 있습니다.

```shell
pip uninstall pandas -y
```

## 테스트 스위트 실행하기

[소스에서](#install-source) pandas를 설치했다면 `pytest pandas`를 실행해 pandas의 모든 단위 테스트를 실행할 수 있습니다.

pandas 모듈 자체에서 [`test()`](https://pandas.pydata.org/docs/reference/api/pandas.test.html#pandas.test "(pandasref에서)") 함수로 단위 테스트를 실행할 수도 있습니다. 테스트 실행에 필요한 패키지는 `pip install "pandas[test]"`로 설치할 수 있습니다.

참고

테스트가 실패했다고 해서 반드시 pandas 설치가 잘못된 것은 아닙니다.

## 의존성

### 필수 의존성

pandas에는 다음 의존성이 필요합니다.

| 패키지 | 지원되는 최소 버전 |
| --- | --- |
| [NumPy](https://numpy.org) | 2.0.2 |
| [python-dateutil](https://dateutil.readthedocs.io/en/stable/) | 2.9.0 |
| [tzdata](https://pypi.org/project/tzdata/) * | / |

* `tzdata`는 Windows와 Pyodide(Emscripten)에서만 필요합니다.

일반적으로 지원되는 최소 버전은 pandas 메이저 또는 마이너 버전의 출시일로부터 약 2년 전의 버전입니다.

### 선택적 의존성

pandas에는 특정 메서드에만 쓰이는 선택적 의존성이 많습니다. 예를 들어 [`pandas.read_hdf()`](https://pandas.pydata.org/docs/reference/api/pandas.read_hdf.html#pandas.read_hdf "(pandasref에서)")에는 `pytables` 패키지가 필요하고, [`DataFrame.to_markdown()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_markdown.html#pandas.DataFrame.to_markdown "(pandasref에서)")에는 `tabulate` 패키지가 필요합니다. 선택적 의존성이 설치되어 있지 않으면, 해당 의존성이 필요한 메서드를 호출할 때 `ImportError`가 발생합니다.

pip를 사용하면 pandas의 선택적 의존성을 선택적 extra(예: `pandas[performance, aws]`)로 설치하거나 파일(예: requirements.txt 또는 pyproject.toml)에서 관리할 수 있습니다. 모든 선택적 의존성은 `pandas[all]`로 설치할 수 있으며, 세부 의존성 묶음은 아래 절에 나와 있습니다.

일반적으로 지원되는 최소 버전은 pandas 메이저 또는 마이너 버전의 출시일로부터 약 1년 전의 버전입니다. 선택적 의존성의 더 오래된 버전도 동작할 수 있지만, 테스트하지 않으며 지원 대상으로 보지 않습니다.

#### 성능 의존성(권장)

참고

이 라이브러리들은 속도를 높여 주며 특히 큰 데이터셋을 다룰 때 효과가 크므로 설치를 적극 권장합니다.

`pip install "pandas[performance]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [numexpr](https://github.com/pydata/numexpr) | 2.11.0 | performance | 여러 코어와 스마트 청킹 및 캐싱을 사용해 특정 숫자 연산의 속도를 크게 높입니다 |
| [bottleneck](https://github.com/pydata/bottleneck) | 1.5.0 | performance | 특수화된 cython 루틴을 사용해 특정 종류의 `nan` 처리 속도를 크게 높입니다. |
| [numba](https://github.com/numba/numba) | 0.61.2 | performance | `engine="numba"`를 받는 연산을 위한 대체 실행 엔진. LLVM 컴파일러를 사용해 Python 함수를 최적화된 기계어 코드로 변환하는 JIT 컴파일러를 사용합니다. |

#### 시각화

`pip install "pandas[plot, output-formatting]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [matplotlib](https://github.com/matplotlib/matplotlib) | 3.10.5 | plot | 플롯 라이브러리 |
| [Jinja2](https://github.com/pallets/jinja) | 3.1.6 | output-formatting | DataFrame.style을 사용한 조건부 서식 |
| [tabulate](https://github.com/astanin/python-tabulate) | 0.9.0 | output-formatting | Markdown에 알맞은 형식으로 출력([tabulate](https://github.com/astanin/python-tabulate) 참고) |

#### 계산

`pip install "pandas[computation]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [SciPy](https://github.com/scipy/scipy) | 1.16.1 | computation | 기타 통계 함수 |
| [xarray](https://github.com/pydata/xarray) | 2025.7.1 | computation | N차원 데이터를 위한 pandas와 비슷한 API |

#### Excel 파일

`pip install "pandas[excel]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [xlrd](https://github.com/python-excel/xlrd) | 2.0.2 | excel | xls 파일 읽기(사용 중단. python-calamine 사용) |
| [xlsxwriter](https://github.com/jmcnamara/XlsxWriter) | 3.2.5 | excel | xlsx 파일 쓰기 |
| [openpyxl](https://openpyxl.readthedocs.io/en/stable/) | 3.1.5 | excel | Excel 2010 xlsx/xlsm/xltx/xltm 파일 읽기 / 쓰기 |
| [pyxlsb](https://github.com/willtrnr/pyxlsb) | 1.0.10 | excel | xlsb 파일 읽기(사용 중단. python-calamine 사용) |
| [python-calamine](https://github.com/dimastbk/python-calamine) | 0.4.0 | excel | xls/xlsx/xlsm/xlsb/xla/xlam/ods 파일 읽기 |
| [odfpy](https://github.com/eea/odfpy) | 1.4.1 | excel | OpenDocument 1.2 파일 읽기 / 쓰기 |

#### HTML

`pip install "pandas[html]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [BeautifulSoup4](https://github.com/wention/BeautifulSoup4) | 4.13.4 | html | read_html을 위한 HTML 파서 |
| [html5lib](https://github.com/html5lib/html5lib-python) | 1.1 | html | read_html을 위한 HTML 파서 |
| [lxml](https://github.com/lxml/lxml) | 6.0.0 | html | read_html을 위한 HTML 파서 |

최상위 [`read_html()`](https://pandas.pydata.org/docs/reference/api/pandas.read_html.html#pandas.read_html "(pandasref에서)") 함수를 사용하려면 다음 라이브러리 조합 중 하나가 필요합니다.

- [BeautifulSoup4](https://www.crummy.com/software/BeautifulSoup)와 [html5lib](https://github.com/html5lib/html5lib-python)
- [BeautifulSoup4](https://www.crummy.com/software/BeautifulSoup)와 [lxml](https://lxml.de)
- [BeautifulSoup4](https://www.crummy.com/software/BeautifulSoup)와 [html5lib](https://github.com/html5lib/html5lib-python)와 [lxml](https://lxml.de)
- [lxml](https://lxml.de)만. 다만 이 방법을 사용하지 **말아야** 하는 이유는 [HTML 테이블 파싱](../user_guide/io.md#io-html-gotchas)을 참고하세요.

경고

- [BeautifulSoup4](https://www.crummy.com/software/BeautifulSoup)를 설치했다면 [lxml](https://lxml.de) 또는 [html5lib](https://github.com/html5lib/html5lib-python) 중 하나 또는 둘 다 설치해야 합니다. [BeautifulSoup4](https://www.crummy.com/software/BeautifulSoup)*만* 설치되어 있으면 [`read_html()`](https://pandas.pydata.org/docs/reference/api/pandas.read_html.html#pandas.read_html "(pandasref에서)")은 동작하지 **않습니다**.
- [HTML 테이블 파싱의 주의 사항](../user_guide/io.md#io-html-gotchas)을 꼭 읽어 보세요. 위 세 라이브러리의 설치와 사용에 관련된 문제를 설명합니다.

#### XML

`pip install "pandas[xml]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [lxml](https://github.com/lxml/lxml) | 6.0.0 | xml | read_xml을 위한 XML 파서이자 to_xml을 위한 트리 빌더 |

#### SQL 데이터베이스

전통적인 드라이버는 `pip install "pandas[postgresql, mysql, sql-other]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [SQLAlchemy](https://github.com/sqlalchemy/sqlalchemy) | 2.0.42 | postgresql, mysql, sql-other | sqlite 이외의 데이터베이스를 위한 SQL 지원 |
| [psycopg2](https://github.com/psycopg/psycopg2) | 2.9.10 | postgresql | sqlalchemy용 PostgreSQL 엔진 |
| [pymysql](https://github.com/PyMySQL/PyMySQL) | 1.1.1 | mysql | sqlalchemy용 MySQL 엔진 |
| [adbc-driver-postgresql](https://github.com/apache/arrow-adbc) | 1.7.0 | postgresql | PostgreSQL용 ADBC 드라이버 |
| [adbc-driver-sqlite](https://github.com/apache/arrow-adbc) | 1.7.0 | sql-other | SQLite용 ADBC 드라이버 |

#### 기타 데이터 소스

`pip install "pandas[hdf5, parquet, iceberg, feather, spss, excel]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [PyTables](https://github.com/PyTables/PyTables) | 3.10.2 | hdf5 | HDF5 기반 읽기 / 쓰기 |
| [zlib](https://github.com/madler/zlib) |  | hdf5 | HDF5용 압축 |
| [fastparquet](https://github.com/dask/fastparquet) | 2024.11.0 |  | Parquet 읽기 / 쓰기(pyarrow가 기본값) |
| [pyarrow](https://github.com/apache/arrow) | 16.0.0 | parquet, feather | Parquet, ORC, feather 읽기 / 쓰기 |
| [PyIceberg](https://py.iceberg.apache.org/) | 0.9.1 | iceberg | Apache Iceberg 읽기 / 쓰기 |
| [pyreadstat](https://github.com/Roche/pyreadstat) | 1.3.0 | spss | SPSS 파일(.sav) 읽기 |
| [odfpy](https://github.com/eea/odfpy) | 1.4.1 | excel | 오픈 도큐먼트 형식(.odf, .ods, .odt) 읽기 / 쓰기 |

경고

- [`read_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.read_orc.html#pandas.read_orc "(pandasref에서)")를 사용하려면 conda로 pyarrow를 설치하는 것을 적극 권장합니다. pypi에서 pyarrow를 설치했다면 [`read_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.read_orc.html#pandas.read_orc "(pandasref에서)")가 실패할 수 있으며, [`read_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.read_orc.html#pandas.read_orc "(pandasref에서)")는 Windows OS와 호환되지 않습니다.

#### 클라우드의 데이터 접근

`pip install "pandas[fss, aws, gcp]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [fsspec](https://github.com/fsspec) | 2025.7.0 | fss, gcp, aws | 단순한 로컬 파일과 HTTP를 넘어서는 파일 처리(s3fs, gcsfs의 필수 의존성). |
| [gcsfs](https://github.com/fsspec/gcsfs) | 2025.7.0 | gcp | Google Cloud Storage 접근 |
| [s3fs](https://github.com/fsspec/s3fs) | 2025.7.0 | aws | Amazon S3 접근 |

#### 클립보드

`pip install "pandas[clipboard]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [PyQt5](https://pypi.org/project/PyQt5/) | 5.15.11 | clipboard | 클립보드 입출력 |
| [qtpy](https://github.com/spyder-ide/qtpy) | 2.4.3 | clipboard | 클립보드 입출력 |

참고

운영 체제에 따라 시스템 수준의 패키지를 설치해야 할 수도 있습니다. Linux에서 클립보드가 동작하려면 CLI 도구인 `xclip`이나 `xsel` 중 하나가 시스템에 설치되어 있어야 합니다.

#### 압축

`pip install "pandas[compression]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [Zstandard](https://github.com/facebook/zstd) | 0.23.0 | compression | Zstandard 압축 |

#### 시간대

`pip install "pandas[timezone]"`로 설치할 수 있습니다.

| 의존성 | 최소 버전 | pip extra | 비고 |
| --- | --- | --- | --- |
| [pytz](https://github.com/stub42/pytz) | 2020.1 | timezone | `zoneinfo`를 대신하는 시간대 라이브러리. |
