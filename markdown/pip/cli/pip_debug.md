<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_debug.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip debug

## 사용법

Unix/macOSWindows

```python
python -m pip debug <options>
```

```python
py -m pip debug <options>
```

경고

이 명령은 디버깅 전용입니다. 옵션과 출력은 임시적이며 예고 없이 바뀔 수 있습니다.

## 설명

디버그 정보를 표시합니다.

## 옵션

**--platform <platform>**
  <platform>과 호환되는 휠만 사용합니다. 기본값은 실행 중인 시스템의 플랫폼입니다. 대상 인터프리터가 지원하는 여러 플랫폼을 지정하려면 이 옵션을 여러 번 사용하세요.

  (환경 변수: `PIP_PLATFORM`)

**--python-version <python_version>**
  휠과 “Requires-Python” 호환성 검사에 사용할 Python 인터프리터 버전. 기본값은 실행 중인 인터프리터에서 얻은 버전입니다. 버전은 점으로 구분된 최대 세 개의 정수로 지정할 수 있습니다(예: 3.0.0은 “3”, 3.7.0은 “3.7”, 또는 “3.7.3”). 메이저-마이너 버전은 점 없는 문자열로도 지정할 수 있습니다(예: 3.7.0은 “37”).

  (환경 변수: `PIP_PYTHON_VERSION`)

**--implementation <implementation>**
  Python 구현 <implementation>과 호환되는 휠만 사용합니다. 예: ‘pp’, ‘jy’, ‘cp’, ‘ip’. 지정하지 않으면 현재 인터프리터 구현을 사용합니다. 구현에 구애받지 않는 휠을 강제하려면 ‘py’를 사용하세요.

  (환경 변수: `PIP_IMPLEMENTATION`)

**--abi <abi>**
  Python abi <abi>와 호환되는 휠만 사용합니다. 예: ‘pypy_41’. 지정하지 않으면 현재 인터프리터의 abi 태그를 사용합니다. 대상 인터프리터가 지원하는 여러 abi를 지정하려면 이 옵션을 여러 번 사용하세요. 이 옵션을 사용할 때는 일반적으로 --implementation, --platform, --python-version을 지정해야 합니다.

  (환경 변수: `PIP_ABI`)
