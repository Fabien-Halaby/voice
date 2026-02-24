import AsyncStorage from '@react-native-async-storage/async-storage'

export const storage = {
  setToken: (token: string) => AsyncStorage.setItem('token', token),
  getToken: () => AsyncStorage.getItem('token'),
  removeToken: () => AsyncStorage.removeItem('token'),

  setUser: (user: any) => AsyncStorage.setItem('user', JSON.stringify(user)),
  getUser: async () => {
    const data = await AsyncStorage.getItem('user')
    return data ? JSON.parse(data) : null
  },
  removeUser: () => AsyncStorage.removeItem('user'),

  clear: () => AsyncStorage.clear(),
}
