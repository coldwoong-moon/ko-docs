<!-- 원문: https://docs.python.org/3.15/installing/index.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 파이썬 모듈 설치하기

널리 사용되는 공개 소스 개발 프로젝트로서, 파이썬에는 적극적으로 지원하는 기여자와 사용자의 커뮤니티가 있으며, 이들은 자신의 소프트웨어를 다른 파이썬 개발자가 공개 소스 라이선스 조건에 따라 사용할 수 있도록 제공합니다.

이를 통해 파이썬 사용자는 효과적으로 공유하고 공동 작업할 수 있으며, 다른 사람들이 공통 (심지어 때로는 희귀한) 문제에 대해 이미 만든 솔루션의 이점을 누릴 수 있을 뿐 아니라, 자체 솔루션을 공동 풀에 잠재적으로 제공할 수 있습니다.

이 지침서는 이 절차의 설치 부분을 다룹니다. 자신의 파이썬 프로젝트를 만들고 공유하는 지침은 [Python packaging user guide](https://packaging.python.org/en/latest/tutorials/packaging-projects/)를 참조하십시오.

참고

기업 및 기타 기관 사용자의 경우, 많은 조직에서 공개 소스 소프트웨어를 사용하고 공헌하는 데 대한 자체 정책을 시행하고 있음을 알고 있어야 합니다. 파이썬과 함께 제공되는 배포 및 설치 도구를 사용할 때 이러한 정책을 고려하십시오.

## 핵심 용어

- **pip**는 선호되는 설치 프로그램입니다. 파이썬 바이너리 설치 프로그램에 기본적으로 포함되어 있습니다.
- *가상 환경* 은 패키지가 시스템 전체에 설치되는 것이 아니라, 특정 응용 프로그램에 사용되도록 설치될 수 있도록 하는 반 격리 된 파이썬 환경입니다.
- `venv`는 가상 환경을 만들기 위한 표준 도구입니다. 기본적으로 만들어진 모든 가상 환경에 **pip**를 설치합니다.
- `virtualenv`는 `venv`의 제삼자 대안(이자 전신)입니다.
- [파이썬 패키지 색인(PyPI)](https://pypi.org)은 다른 파이썬 사용자가 사용할 수 있도록 제공되는, 공개 소스 라이선스가 부여된 패키지의 공용 저장소입니다.
- [파이썬 패키징 위원회](https://www.pypa.io/)는 표준 패키징 도구와 관련 메타 데이터 및 파일 형식 표준의 유지 보수와 발전을 담당하는 개발자와 문서 작성자의 모임입니다. 이들은 [GitHub](https://github.com/pypa)에서 다양한 도구, 문서, 이슈 추적기를 유지 관리합니다.

버전 3.5에서 변경: 이제 가상 환경을 만드는데 `venv` 사용을 권장합니다.

더 보기

[파이썬 패키징 사용자 지침서: 가상 환경 생성과 사용](https://packaging.python.org/installing/#creating-virtual-environments)

## 기본 사용법

표준 패키징 도구는 모두 명령 줄에서 사용하도록 설계되었습니다.

다음 명령은 PyPI에서 최신 버전의 모듈과 그 의존성을 설치합니다:

```shell
python -m pip install SomePackage
```

참고

POSIX 사용자(맥 OS 와 리눅스 사용자를 포함합니다)의 경우, 이 지침서의의 예제는 [가상 환경](../glossary.md#term-virtual-environment) 을 사용한다고 가정합니다.

윈도우 사용자의 경우, 이 지침서의 예제는 파이썬을 설치할 때 시스템 PATH 환경 변수를 조정하는 옵션이 선택되었다고 가정합니다.

정확한 버전이나 최소 버전을 명령 줄에서 직접 지정할 수도 있습니다. `>`, `<` 와 같은 비교 연산자나 셸에서 해석되는 다른 특수 문자를 사용할 때는, 패키지 이름과 버전을 큰따옴표로 묶어야 합니다:

```shell
python -m pip install SomePackage==1.0.4    # 특정 버전
python -m pip install "SomePackage>=1.0.4"  # 최소 버전
```

일반적으로, 적절한 모듈이 이미 설치되어있으면, 다시 설치하려고 해도 아무런 효과가 없습니다. 기존 모듈을 업그레이드하려면 명시적으로 요청해야 합니다:

```shell
python -m pip install --upgrade SomePackage
```

**pip**와 그 기능에 관한 더 많은 정보와 자원은 [파이썬 패키징 사용자 지침서](https://packaging.python.org)에서 찾을 수 있습니다.

가상 환경의 생성은 [`venv`](../library/venv.md#module-venv "venv: Creation of virtual environments.") 모듈을 통해 수행됩니다. 활성 가상 환경에 패키지를 설치하려면 위에 표시된 명령을 사용합니다.

더 보기

[파이썬 패키징 사용자 지침서: 파이썬 배포 패키지 설치하기](https://packaging.python.org/installing/)

## 어떻게 …?

이것들은 몇 가지 일반적인 작업에 대한 빠른 답변 또는 링크입니다.

### … 현재 사용자만을 위해 패키지를 설치합니까?

`--user` 옵션을 `python -m pip install` 에 넘겨주면 시스템의 모든 사용자가 아닌 현재 사용자를 위해서만 패키지를 설치합니다.

### … 과학 계산용 파이썬 패키지를 설치합니까?

많은 과학 계산용 파이썬 패키지는 복잡한 바이너리 의존성을 갖고 있으며, 현재 **pip**를 직접 사용하여 설치하기가 쉽지 않습니다. 사용자가 이러한 패키지를 **pip**로 설치하려고 시도하는 것보다 [다른 방법](https://packaging.python.org/science/)으로 설치하는 것이 더 쉬운 경우가 많습니다.

더 보기

[파이썬 패키징 사용자 지침서: 과학 계산용 패키지 설치하기](https://packaging.python.org/science/)

### … 병렬로 설치된 여러 버전의 파이썬으로 작업합니까?

리눅스, macOS 및 다른 POSIX 시스템에서는, 버전이 지정된 파이썬 명령을 `-m` 스위치와 조합하여 적절한 **pip** 사본을 실행하세요:

```shell
python3    -m pip install SomePackage  # default Python 3
python3.14 -m pip install SomePackage  # specifically Python 3.14
```

적절히 버전이 지정된 **pip** 명령도 제공될 수 있습니다.

윈도우에서는, **py** 파이썬 실행기를 `-m` 스위치와 조합하여 사용하세요:

```shell
py -3    -m pip install SomePackage  # default Python 3
py -3.14 -m pip install SomePackage  # specifically Python 3.14
```

## 흔히 만나는 설치 문제

### 리눅스에 시스템 파이썬 설치하기

리눅스 시스템에서는, 일반적으로 파이썬 설치가 배포판의 일부로 포함됩니다. 이 파이썬 설치에 설치하려면 시스템에 대한 루트 액세스가 필요하며, **pip**를 사용하여 구성 요소가 예기치 않게 업그레이드되면 시스템 패키지 관리자와 시스템의 다른 구성 요소의 작동을 방해할 수 있습니다.

이러한 시스템에서는, **pip**로 패키지를 설치할 때 가상 환경이나 사용자별 설치를 사용하는 것이 더 나은 경우가 많습니다.

### Pip가 설치되지 않았습니다.

**pip**가 기본적으로 설치되지 않았을 수도 있습니다. 한 가지 가능한 해결법은 다음과 같습니다:

```shell
python -m ensurepip --default-pip
```

[pip 설치](https://packaging.python.org/en/latest/tutorials/installing-packages/#ensure-pip-setuptools-and-wheel-are-up-to-date)에 대한 추가 자원도 있습니다.

### 바이너리 확장 설치하기

파이썬은 한때 소스 기반 배포에 크게 의존했으며, 최종 사용자가 설치 과정의 일부로 소스에서 확장 모듈을 컴파일할 것으로 기대했습니다.

바이너리 휠 형식이 도입되고 PyPI를 통해 휠을 게시할 수 있게 됨에 따라, 사용자가 확장을 직접 빌드할 필요 없이 미리 빌드된 확장을 설치할 수 있는 경우가 점점 많아져서 이 문제는 줄어들고 있습니다.

미리 빌드된 휠 파일로 아직 제공되지 않는 [과학 계산용 소프트웨어](https://packaging.python.org/science/)를 설치하기 위한 해결책 중 일부는 다른 바이너리 확장을 로컬에서 빌드할 필요 없이 얻는 데도 도움이 될 수 있습니다.

더 보기

[파이썬 패키징 사용자 지침서: 바이너리 확장](https://packaging.python.org/extensions/)
