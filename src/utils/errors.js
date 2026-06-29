export const errors = {
  ALL_MUST_BE_FILLED: 'Все поля должны быть заполнены',
  EMAIL: 'Неверный емейл',
  EMAIL_IS_USE: 'Этот емейл уже используется',
  EQUAL_FIELD: 'Введенные пароли не совпадают',
  INVALID_EMAIL_OR_PASSWORD: 'Неверный емейл или пароль',
  INVALID_PASSWORD: 'Неверный пароль',
  STRING_MAX: 'Длина должна быть не более {expected} символов',
  STRING_MIN: 'Длина должна быть от {expected} символов',
}

export const UNKNOWN_ERROR = Object.freeze({
  message: 'UNKNOWN_ERROR',
  code: 'client_000',
  fields: [],
  info: {},
})

export const getErrorMessage = (error) => {
  if (!error || errors[error.message] === undefined) {
    return error?.message || 'Неизвестная ошибка'
  }

  const template = errors[error.message]
  const expected = error?.info?.expected

  return template.replace('{expected}', expected ?? '-')
}
