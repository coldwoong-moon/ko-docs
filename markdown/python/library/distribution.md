<!-- 원문: https://docs.python.org/3.15/library/distribution.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 소프트웨어 패키징 및 배포

이 라이브러리는 파이썬 소프트웨어를 게시하고 설치하는 데 도움을 줍니다. 이 모듈은 [파이썬 패키지 색인](https://pypi.org)과 함께 작동하도록 설계되었지만, 로컬 색인 서버와 함께 사용할 수도, 색인 서버 없이 사용할 수도 있습니다.

- [`ensurepip` — `pip` 설치 프로그램 부트스트랩](ensurepip.md)
  - [명령 줄 인터페이스](ensurepip.md#command-line-interface)
  - [모듈 API](ensurepip.md#module-api)
- [`venv` — 가상 환경 생성](venv.md)
  - [가상 환경 만들기](venv.md#creating-virtual-environments)
  - [venv의 작동 방식](venv.md#how-venvs-work)
  - [API](venv.md#api)
  - [`EnvBuilder` 확장 예제](venv.md#an-example-of-extending-envbuilder)
- [`zipapp` — 실행 가능한 파이썬 zip 아카이브 관리](zipapp.md)
  - [기본 예](zipapp.md#basic-example)
  - [명령 줄 인터페이스](zipapp.md#command-line-interface)
  - [파이썬 API](zipapp.md#python-api)
  - [예](zipapp.md#examples)
  - [인터프리터 지정하기](zipapp.md#specifying-the-interpreter)
  - [zipapp으로 독립형 응용 프로그램 만들기](zipapp.md#creating-standalone-applications-with-zipapp)
    - [경고](zipapp.md#caveats)
  - [파이썬 Zip 응용 프로그램 아카이브 형식](zipapp.md#the-python-zip-application-archive-format)
