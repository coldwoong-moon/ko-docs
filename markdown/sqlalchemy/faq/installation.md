<!-- 원문: https://docs.sqlalchemy.org/en/21/faq/installation.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치

- [asyncio를 사용하려고 하면 greenlet이 설치되지 않았다는 오류가 발생합니다](#i-m-getting-an-error-about-greenlet-not-being-installed-when-i-try-to-use-asyncio)

## asyncio를 사용하려고 하면 greenlet이 설치되지 않았다는 오류가 발생합니다

2.1 계열에서는 `greenlet` 종속성이 기본적으로 설치되지 않습니다. `greenlet`을 포함하여 설치하려면 `pip install` 명령에 `asyncio` [setuptools extra](https://packaging.python.org/en/latest/tutorials/installing-packages/#installing-setuptools-extras)를 추가해야 합니다.

```text
pip install sqlalchemy[asyncio]
```

자세한 배경 설명은 [Asyncio 플랫폼 설치 참고 사항](../orm/extensions/asyncio.md#asyncio-install)을 참고하세요.

더 보기

[Asyncio 플랫폼 설치 참고 사항](../orm/extensions/asyncio.md#asyncio-install)
