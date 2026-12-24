<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_inspect.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip inspect

버전 22.2에 추가.

## 사용법

Unix/macOSWindows

```python
python -m pip inspect [options]
```

```python
py -m pip inspect [options]
```

## 설명

Python 환경의 내용을 검사하고 JSON 형식의 보고서를 생성합니다.

JSON 출력의 형식은 [pip inspect JSON 출력 명세](../reference/inspect-report.md)에 설명되어 있습니다.

## 옵션

**--local**
  전역 접근 권한이 있는 virtualenv인 경우 전역으로 설치된 패키지를 나열하지 않습니다.

  (환경 변수: `PIP_LOCAL`)

**--user**
  user-site에 설치된 패키지만 출력합니다.

  (환경 변수: `PIP_USER`)

**--path <path>**
  패키지를 나열할 때 지정한 설치 경로로 제한합니다(여러 번 사용할 수 있음).

  (환경 변수: `PIP_PATH`)
