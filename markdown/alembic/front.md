<!-- 원문: https://alembic.sqlalchemy.org/en/latest/front.html | Alembic 1.20.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 머리말

Alembic 프로젝트에 관한 정보입니다.

## 프로젝트 홈페이지

Alembic은 GitHub의 SQLAlchemy 조직 아래 <https://github.com/sqlalchemy/alembic> 에서 호스팅됩니다.

릴리스와 프로젝트 상태는 Pypi의 <https://pypi.python.org/pypi/alembic> 에서 볼 수 있습니다.

이 문서의 가장 최근 게시 버전은 <https://alembic.sqlalchemy.org> 에 있습니다.

## 설치

Alembic은 시스템 전체에 설치할 수도 있지만, [가상 환경](https://docs.python.org/3/tutorial/venv.html) 안에 로컬로 설치하는 것이 더 일반적입니다. SQLAlchemy와 데이터베이스 드라이버처럼 로컬 설치에 더 적합한 라이브러리도 함께 사용하기 때문입니다.

아래 문서는 **프로젝트에 Alembic을 설치하는 한 가지 방법일 뿐이며**, 이런 방법은 많습니다. 아래 문서는 따로 정해 둔 프로젝트 구성이 없는 사용자만을 위해 제공합니다.

특정 프로젝트를 위한 가상 환경은 [Python venv 라이브러리](https://docs.python.org/3/library/venv.html)로 만들 수 있습니다:

```python
$ cd /path/to/your/project
$ python -m venv .venv
```

이제 `/path/to/your/project/.venv/bin/python`에 사용할 수 있는 Python 인터프리터가 있고, `/path/to/your/project/.venv/bin/pip`에는 [pip](http://pypi.python.org/pypi/pip) 설치 도구가 있습니다.

다음으로, venv가 설치한 `activate` 명령을 사용하면 이 새 Python 환경에 속한 모든 실행 파일이 로컬 경로에 포함됩니다:

```python
$ source /path/to/your/project/.venv/bin/activate
```

이제 다음과 같이 Alembic을 설치합니다:

```python
$ pip install alembic
```

설치하면 가상 환경에 `alembic` 명령이 추가됩니다. 이 가상 환경에서 Alembic으로 하는 모든 작업은 다음과 같이 이 명령을 통해 진행합니다:

```python
$ alembic init alembic
```

마지막으로, 프로젝트 자체가 설치 가능하다면, 즉 `pyproject.toml` 파일이나 `setup.py` 스크립트가 있다면 `pip`로 설치하여 로컬 프로젝트를 같은 로컬 환경의 일부로 만들 수 있습니다. 필요하면 “editable” 모드를 사용합니다:

```python
$ pip install -e .
```

### 의존성

Alembic의 설치 과정은 다른 의존성과 함께 [SQLAlchemy](https://www.sqlalchemy.org)가 설치되도록 합니다. Alembic은 SQLAlchemy **2.0.0** 버전부터 동작합니다.

버전 1.20.0에서 변경: 2.0.0보다 오래된 SQLAlchemy에 대한 지원이 제거되었습니다.

Alembic은 Python **3.10 이상** 버전을 지원합니다.

버전 1.17에서 변경: Alembic은 이제 Python 3.10 이상을 지원합니다.

### 버전 체계

Alembic의 버전 체계는 [SQLAlchemy의 버전 체계](https://www.sqlalchemy.org/download.html#versions)를 기반으로 합니다. 특히 Alembic은 세 자리 버전 체계를 사용하지만 **SemVer를 사용하지 않는다**는 점에 유의해야 합니다. SQLAlchemy와 Alembic의 체계에서 **가운데 숫자는 “중요 마이너 릴리스(Significant Minor Release)”로 간주하며, 여기에는 이전에 사용 중단된 API의 제거가 포함될 수 있고 아주 드문 경우 하위 호환성이 깨질 위험이 있습니다**.

즉, 버전 “1.8.0”, “1.9.0”, “1.10.0”, “1.11.0” 등은 **중요 마이너 릴리스**이며, 새로운 API 기능을 포함하고 기존 기능을 제거하거나 수정할 수 있습니다.

따라서 Alembic 릴리스를 [고정(pinning)](https://pip.pypa.io/en/stable/topics/repeatable-installs/)할 때는 API 변경을 피하기 위해 “메이저”와 “마이너” 숫자까지 고정하세요.

“2.0”으로의 변경 같은 진정한 “메이저” 릴리스에는 기반 기능의 완전한 재설계와 구조 변경이 포함됩니다. 현재 그런 일련의 변경은 계획되어 있지 않지만, “autogenerate” 체계 전체를 새로운 접근 방식으로 교체하는 것과 같은 변경이라면 그 수준의 변경에 해당할 것입니다.

## 커뮤니티

Alembic은 [Mike Bayer](http://techspot.zzzeek.org)가 개발하며, [SQLAlchemy](https://www.sqlalchemy.org) 프로젝트의 일부입니다.

사용자 문제, 잠재적 버그와 기능에 대한 논의는 [GitHub Discussions](https://github.com/sqlalchemy/alembic/discussions/)에서 하는 것이 가장 쉽습니다.

## 버그

Alembic의 버그와 기능 개선 사항은 [GitHub 이슈 트래커](https://github.com/sqlalchemy/alembic/issues/)에 보고해 주세요.
