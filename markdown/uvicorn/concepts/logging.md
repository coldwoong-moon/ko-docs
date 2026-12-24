<!-- 원문: https://uvicorn.dev/concepts/logging/ | Uvicorn 0.58.0 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

Uvicorn은 Python에 내장된 [`logging`](https://docs.python.org/3/library/logging.html) 모듈을 사용하며, 별도 설정 없이 세 개의 로거를 제공합니다:

| 로거 이름      | 용도                                            |
|------------------|----------------------------------------------------|
| `uvicorn`        | 부모 로거(직접 사용하는 일은 드묾)               |
| `uvicorn.error`  | 서버 수준 메시지(시작, 종료, 오류)   |
| `uvicorn.access` | 요청별 액세스 로그 줄                        |

!!! note "참고"
    이름과 달리 `uvicorn.error`는 오류 메시지에만 한정되지 **않습니다**. Gunicorn이 메인 로거에 이름을 붙이는 방식과 비슷한 범용 서버 로거입니다. 배경은 [#562](https://github.com/encode/uvicorn/issues/562)를 참고하세요.

## 기본 설정

기본적으로 Uvicorn은 다음 [`dictConfig()`](https://docs.python.org/3/library/logging.config.html#logging.config.dictConfig) 설정을 적용합니다:

```python
LOGGING_CONFIG = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "default": {
            "()": "uvicorn.logging.DefaultFormatter",
            "fmt": "%(levelprefix)s %(message)s",
            "use_colors": None,
        },
        "access": {
            "()": "uvicorn.logging.AccessFormatter",
            "fmt": '%(levelprefix)s %(client_addr)s - "%(request_line)s" %(status_code)s',
        },
    },
    "handlers": {
        "default": {
            "formatter": "default",
            "class": "logging.StreamHandler",
            "stream": "ext://sys.stderr",
        },
        "access": {
            "formatter": "access",
            "class": "logging.StreamHandler",
            "stream": "ext://sys.stdout",
        },
    },
    "loggers": {
        "uvicorn": {"handlers": ["default"], "level": "INFO", "propagate": False},
        "uvicorn.error": {"level": "INFO"},
        "uvicorn.access": {"handlers": ["access"], "level": "INFO", "propagate": False},
    },
}
```

## 사용자 지정 로깅 설정

`--log-config` 옵션(또는 `uvicorn.run()`을 호출할 때 `log_config`)으로 사용자 지정 로깅 설정 파일을 제공할 수 있습니다.

Uvicorn은 세 가지 파일 형식을 지원합니다:

| 확장자      | 로더                       | 참고                                       |
|----------------|------------------------------|---------------------------------------------|
| `.json`        | `logging.config.dictConfig`  | 표준 JSON `dictConfig` 스키마.          |
| `.yaml`/`.yml` | `logging.config.dictConfig`  | **PyYAML** 필요(`uvicorn[standard]`).  |
| 그 외      | `logging.config.fileConfig`  | 고전적인 INI 스타일 형식.                   |

### YAML 예

`log_config.yaml`이라는 파일을 만듭니다:

```yaml
version: 1
disable_existing_loggers: false
formatters:
  default:
    "()": uvicorn.logging.DefaultFormatter
    fmt: "%(asctime)s - %(levelprefix)s %(message)s"
    datefmt: "%Y-%m-%d %H:%M:%S"
    use_colors: null
  access:
    "()": uvicorn.logging.AccessFormatter
    fmt: '%(asctime)s - %(levelprefix)s %(client_addr)s - "%(request_line)s" %(status_code)s'
    datefmt: "%Y-%m-%d %H:%M:%S"
handlers:
  default:
    formatter: default
    class: logging.StreamHandler
    stream: ext://sys.stderr
  access:
    formatter: access
    class: logging.StreamHandler
    stream: ext://sys.stdout
loggers:
  uvicorn:
    handlers:
      - default
    level: INFO
    propagate: false
  uvicorn.error:
    level: INFO
  uvicorn.access:
    handlers:
      - access
    level: INFO
    propagate: false
```

그런 다음 Uvicorn에 전달합니다:

=== "CLI"

    ```bash
    uvicorn main:app --log-config log_config.yaml
    ```

=== "Programmatic"

    ```python
    uvicorn.run("main:app", log_config="log_config.yaml")
    ```

### JSON 예

`log_config.json`이라는 파일을 만듭니다:

```json
{
  "version": 1,
  "disable_existing_loggers": false,
  "formatters": {
    "default": {
      "()": "uvicorn.logging.DefaultFormatter",
      "fmt": "%(asctime)s - %(levelprefix)s %(message)s",
      "datefmt": "%Y-%m-%d %H:%M:%S",
      "use_colors": null
    },
    "access": {
      "()": "uvicorn.logging.AccessFormatter",
      "fmt": "%(asctime)s - %(levelprefix)s %(client_addr)s - \"%(request_line)s\" %(status_code)s",
      "datefmt": "%Y-%m-%d %H:%M:%S"
    }
  },
  "handlers": {
    "default": {
      "formatter": "default",
      "class": "logging.StreamHandler",
      "stream": "ext://sys.stderr"
    },
    "access": {
      "formatter": "access",
      "class": "logging.StreamHandler",
      "stream": "ext://sys.stdout"
    }
  },
  "loggers": {
    "uvicorn": {
      "handlers": ["default"],
      "level": "INFO",
      "propagate": false
    },
    "uvicorn.error": {
      "level": "INFO"
    },
    "uvicorn.access": {
      "handlers": ["access"],
      "level": "INFO",
      "propagate": false
    }
  }
}
```

### 프로그래밍 방식의 `dictConfig`

프로그래밍 방식으로 실행할 때 딕셔너리를 직접 전달할 수도 있습니다:

```python
import uvicorn

log_config = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {
        "default": {
            "()": "uvicorn.logging.DefaultFormatter",
            "fmt": "%(asctime)s - %(levelprefix)s %(message)s",
            "datefmt": "%Y-%m-%d %H:%M:%S",
        },
        "access": {
            "()": "uvicorn.logging.AccessFormatter",
            "fmt": '%(asctime)s - %(levelprefix)s %(client_addr)s - "%(request_line)s" %(status_code)s',
            "datefmt": "%Y-%m-%d %H:%M:%S",
        },
    },
    "handlers": {
        "default": {
            "formatter": "default",
            "class": "logging.StreamHandler",
            "stream": "ext://sys.stderr",
        },
        "access": {
            "formatter": "access",
            "class": "logging.StreamHandler",
            "stream": "ext://sys.stdout",
        },
    },
    "loggers": {
        "uvicorn": {"handlers": ["default"], "level": "INFO", "propagate": False},
        "uvicorn.error": {"level": "INFO"},
        "uvicorn.access": {"handlers": ["access"], "level": "INFO", "propagate": False},
    },
}

uvicorn.run("main:app", log_config=log_config)
```

## 흔한 활용법

### 로그를 파일에 기록하기

Uvicorn의 서버 로그를 콘솔뿐만 아니라 파일에도 기록하려면 `uvicorn` 로거에 `FileHandler`를 추가하세요:

```yaml
version: 1
disable_existing_loggers: false
formatters:
  default:
    "()": uvicorn.logging.DefaultFormatter
    fmt: "%(asctime)s - %(levelprefix)s %(message)s"
    datefmt: "%Y-%m-%d %H:%M:%S"
    use_colors: false
  access:
    "()": uvicorn.logging.AccessFormatter
    fmt: '%(asctime)s - %(levelprefix)s %(client_addr)s - "%(request_line)s" %(status_code)s'
    datefmt: "%Y-%m-%d %H:%M:%S"
handlers:
  default:
    formatter: default
    class: logging.StreamHandler
    stream: ext://sys.stderr
  access:
    formatter: access
    class: logging.StreamHandler
    stream: ext://sys.stdout
  file:
    formatter: default
    class: logging.FileHandler
    filename: uvicorn.log
loggers:
  uvicorn:
    handlers:
      - default
      - file
    level: INFO
    propagate: false
  uvicorn.error:
    level: INFO
  uvicorn.access:
    handlers:
      - access
    level: INFO
    propagate: false
```

이 예에서 `uvicorn.access`는 여전히 stdout에만 기록합니다. 액세스 로그도 파일에 기록하려면 `uvicorn.access.handlers` 리스트에 `file`을 추가하세요.

### 액세스 로그 비활성화하기

`--no-access-log` CLI 플래그를 사용하거나 프로그래밍 방식으로 `access_log=False`를 설정하세요. 이렇게 하면 `uvicorn.error` 로거에 영향을 주지 않고 `uvicorn.access`의 모든 핸들러가 제거됩니다.

### 색상 비활성화하기

명령줄에서 `--no-use-colors`를 전달하거나 프로그래밍 방식으로 `use_colors=False`를 설정하세요. 사용자 지정 `--log-config`를 사용할 때는 `uvicorn.logging.ColourizedFormatter`를 확장하는 각 포매터에 `use_colors: false`를 설정하세요.

### 표준 포매터 사용하기

Uvicorn의 색상 출력이 필요 없다면 대신 표준 `logging.Formatter`를 사용할 수 있습니다:

```yaml
version: 1
disable_existing_loggers: false
formatters:
  default:
    format: "%(asctime)s [%(levelname)s] %(name)s: %(message)s"
    datefmt: "%Y-%m-%d %H:%M:%S"
handlers:
  default:
    formatter: default
    class: logging.StreamHandler
    stream: ext://sys.stderr
loggers:
  uvicorn:
    handlers:
      - default
    level: INFO
    propagate: false
  uvicorn.error:
    level: INFO
  uvicorn.access:
    handlers:
      - default
    level: INFO
    propagate: false
```

!!! warning "경고"
    액세스 로거에 표준 `logging.Formatter`를 사용하면 `%(client_addr)s`, `%(request_line)s`, `%(status_code)s` 자리표시자를 **사용할 수 없습니다**. 액세스 로그 줄은 표준 `%(message)s` 필드만으로 서식이 지정됩니다.
