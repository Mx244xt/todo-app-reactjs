const Title = ({ title }: { title: string }) => {
  return (
    <h1 className='text-3xl sm:text-4xl font-bold text-gray-700 dark:text-gray-100'>{title}</h1>
  );
};

export default Title;